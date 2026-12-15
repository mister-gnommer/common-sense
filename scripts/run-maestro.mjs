import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { closeSync, existsSync, mkdtempSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import appConfig from '../app.json' with { type: 'json' };

const expoCli = fileURLToPath(import.meta.resolve('expo/bin/cli'));
const appId = appConfig.expo.android.package;
const scheme = appConfig.expo.scheme;
const testRun = randomUUID();
const fixtures = [
  { fixture: 'live', speed: 'live', flows: ['level-live', 'level-direct', 'level-calibration', 'speed-live'] },
  { fixture: 'waiting', flows: ['level-status'], status: '(Waiting for motion data|Oczekiwanie na dane o ruchu)' },
  { fixture: 'unavailable', flows: ['level-status'], status: '(Motion data unavailable|Brak danych o ruchu)' },
  { fixture: 'live', speed: 'waiting', flows: ['speed-permission'] },
  { fixture: 'live', speed: 'unavailable', flows: ['speed-unavailable'] },
];
const results = new Map();
const interrupt = new AbortController();
process.once('SIGINT', () => interrupt.abort(130));
process.once('SIGTERM', () => interrupt.abort(143));

function adb(...args) {
  return execFileSync('adb', args, { encoding: 'utf8', timeout: 10_000 }).trim();
}

function start(program, args, logPath, env = process.env) {
  const log = openSync(logPath, 'w');
  let child;
  try {
    child = spawn(program, args, { env, signal: interrupt.signal, stdio: ['ignore', log, log] });
  } finally {
    closeSync(log);
  }

  child.on('error', (error) => {
    if (interrupt.signal.aborted) {
      return;
    }
    console.error(program === 'maestro' && error.code === 'ENOENT'
      ? 'Install the Maestro CLI and make sure `maestro` is on your PATH.'
      : error.message);
  });
  const finished = new Promise((resolve) => child.once('close', resolve));
  return { child, finished };
}

async function findPort() {
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const { port } = socket.address();
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

async function waitForMetro(child, port) {
  const deadline = performance.now() + 30_000;
  while (performance.now() < deadline) {
    interrupt.signal.throwIfAborted();
    if (!child.pid || child.exitCode !== null || child.signalCode !== null) {
      throw new Error('Metro stopped before it was ready.');
    }
    const status = await fetch(`http://127.0.0.1:${port}/status`, {
      signal: AbortSignal.any([interrupt.signal, AbortSignal.timeout(1000)]),
    }).then((response) => response.ok ? response.text() : null).catch(() => null);
    if (status === 'packager-status:running') {
      return;
    }
    await delay(250, undefined, { signal: interrupt.signal });
  }
  throw new Error(`Metro did not become ready on port ${port}.`);
}

function seconds(ms) {
  return `${(ms / 1000).toFixed(1)}s`;
}

function maestroCases(reportPath) {
  const cases = new Map();
  if (!existsSync(reportPath)) {
    return cases;
  }

  // Maestro emits each flow's name, status and duration as JUnit attributes.
  const report = readFileSync(reportPath, 'utf8');
  for (const [, attributes] of report.matchAll(/<testcase\b([^>]*)>/g)) {
    const name = /\bname="([^"]+)"/.exec(attributes)?.[1];
    const status = /\bstatus="([^"]+)"/.exec(attributes)?.[1];
    const time = /\btime="([^"]+)"/.exec(attributes)?.[1];
    if (name && status) {
      cases.set(name, { status, time });
    }
  }
  return cases;
}

async function runFixture(device, { fixture, speed = 'waiting', flows, status }, runLogs) {
  const logs = mkdtempSync(join(runLogs, `${flows[0]}-${fixture}-`));
  const started = performance.now();
  const port = await findPort();
  const socket = `tcp:${port}`;
  interrupt.signal.throwIfAborted();
  adb('-s', device, 'reverse', '--no-rebind', socket, socket);
  let metro;
  let ready;
  let maestroMs;
  try {
    metro = start(process.execPath, [expoCli, 'start', '--dev-client', '--localhost', '--port', String(port)], join(logs, 'metro.log'), {
      ...process.env,
      CI: '1',
      EXPO_PUBLIC_LEVEL_FIXTURE: fixture,
      EXPO_PUBLIC_LEVEL_TEST_RUN: testRun,
      EXPO_PUBLIC_SPEED_FIXTURE: speed,
    });
    await waitForMetro(metro.child, port);
    ready = performance.now();
    // SDK 58 forwards the route to Expo Router after stripping the launcher parameters.
    const launch = new URLSearchParams({
      __expo_url: `http://127.0.0.1:${port}`,
      __expo_disable_onboarding: '1',
      __expo_disable_fab: '1',
      __expo_disable_auto_launch: '1',
    });
    const parameters = [
      '-e', `APP_ID=${appId}`,
      '-e', `DASHBOARD_URL=${scheme}://?${launch}`,
      '-e', `LEVEL_URL=${scheme}://level?${launch}`,
    ];
    if (status) {
      parameters.push('-e', `LEVEL_STATUS=${status}`);
    }

    const config = join(logs, 'config.yaml');
    const report = join(logs, 'results.xml');
    // Level calibration changes the same fixture state the earlier flows read.
    const sequence = flows.map((flow) => `    - ${flow}\n`).join('');
    writeFileSync(config, `executionOrder:\n  continueOnFailure: false\n  flowsOrder:\n${sequence}`);
    const { finished } = start('maestro', [
      '--device', device, 'test', '--no-ansi', '--config', config, '--format', 'JUNIT', '--output', report,
      '--debug-output', join(logs, 'debug'),
      ...parameters, ...flows.map((flow) => `.maestro/${flow}.yaml`),
    ], join(logs, 'maestro.log'));
    const code = await finished;
    maestroMs = performance.now() - ready;
    const cases = maestroCases(report);
    let passed = 0;
    for (const flow of flows) {
      const label = `${flow} (${flow.startsWith('speed-') ? speed : fixture})`;
      const test = cases.get(flow);
      if (test?.status === 'SUCCESS') {
        passed += 1;
        results.set(label, { outcome: 'PASS', time: test.time });
      } else if (test?.status === 'ERROR') {
        results.set(label, { outcome: 'FAIL', time: test.time });
      } else if (interrupt.signal.aborted || test?.status === 'CANCELED' || test?.status === 'STOPPED') {
        results.set(label, { outcome: 'CANCELED', time: test?.time });
      }
    }
    if (code !== 0 || passed !== flows.length) {
      throw new Error(`Maestro passed ${passed}/${flows.length} flows for the ${fixture} fixture. See ${logs}.`);
    }
  } finally {
    const cleanupStarted = performance.now();
    metro?.child.kill();
    await metro?.finished;
    try {
      adb('-s', device, 'reverse', '--remove', socket);
    } catch {
      console.warn(`Unable to remove ADB reverse mapping ${socket} on ${device}.`);
    }
    const setup = seconds((ready ?? cleanupStarted) - started);
    const run = maestroMs === undefined ? 'not run' : seconds(maestroMs);
    console.log(`  ${flows[0]} (${fixture}): setup ${setup}, Maestro ${run}, cleanup ${seconds(performance.now() - cleanupStarted)}`);
  }
}

const suiteStarted = performance.now();

try {
  let device;
  try {
    device = adb('get-serialno');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('Install Android SDK Platform-Tools and make sure `adb` is on your PATH.', { cause: error });
    }
    throw new Error('ADB could not select an Android device. Check `adb devices` or set ANDROID_SERIAL.', {
      cause: error,
    });
  }
  const packages = adb('-s', device, 'shell', 'pm', 'list', 'packages', '--user', 'current', appId);
  if (!packages.split(/\r?\n/).includes(`package:${appId}`)) {
    throw new Error(`Install the Common Sense development build (${appId}) on the selected Android device.`);
  }

  const runLogs = mkdtempSync(join(tmpdir(), 'common-sense-maestro-'));
  console.log(`Maestro logs: ${runLogs}`);
  for (const fixture of fixtures) {
    await runFixture(device, fixture, runLogs);
  }
} catch (error) {
  if (!interrupt.signal.aborted) {
    console.error(error.message);
    process.exitCode = 1;
  }
} finally {
  if (interrupt.signal.aborted) {
    process.exitCode = interrupt.signal.reason;
  }
  console.log(`\nMaestro summary (${seconds(performance.now() - suiteStarted)})`);
  for (const { fixture, speed, flows } of fixtures) {
    for (const flow of flows) {
      const label = `${flow} (${flow.startsWith('speed-') ? speed : fixture})`;
      const { outcome = 'NOT RUN', time } = results.get(label) ?? {};
      const duration = time ? `  ${seconds(Number(time) * 1000)}` : '';
      console.log(`  ${outcome.padEnd(8)} ${label}${duration}`);
    }
  }
}

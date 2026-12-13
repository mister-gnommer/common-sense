import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import appConfig from '../app.json' with { type: 'json' };

const expoCli = fileURLToPath(import.meta.resolve('expo/bin/cli'));
const appId = appConfig.expo.android.package;
const scheme = appConfig.expo.scheme;
const testRun = randomUUID();
const fixtures = [
  { fixture: 'live', flows: ['level-live', 'level-direct', 'level-calibration'] },
  { fixture: 'waiting', flows: ['level-status'], status: '(Waiting for motion data|Oczekiwanie na dane o ruchu)' },
  { fixture: 'unavailable', flows: ['level-status'], status: '(Motion data unavailable|Brak danych o ruchu)' },
];
const results = new Map();
const interrupt = new AbortController();
process.once('SIGINT', () => interrupt.abort(130));
process.once('SIGTERM', () => interrupt.abort(143));

function adb(...args) {
  return execFileSync('adb', args, { encoding: 'utf8', timeout: 10_000 }).trim();
}

function start(program, args, env = process.env) {
  const child = spawn(program, args, { env, signal: interrupt.signal, stdio: 'inherit' });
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
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    interrupt.signal.throwIfAborted();
    if (!child.pid || child.exitCode !== null || child.signalCode !== null) {
      throw new Error('Metro stopped before it was ready.');
    }
    const response = await fetch(`http://127.0.0.1:${port}/status`, {
      signal: AbortSignal.any([interrupt.signal, AbortSignal.timeout(1000)]),
    }).catch(() => null);
    if (response?.ok && (await response.text()) === 'packager-status:running') {
      return;
    }
    await delay(250);
  }
  throw new Error(`Metro did not become ready on port ${port}.`);
}

async function runFixture(device, { fixture, flows, status }) {
  const port = await findPort();
  const socket = `tcp:${port}`;
  interrupt.signal.throwIfAborted();
  adb('-s', device, 'reverse', '--no-rebind', socket, socket);
  let metro;
  try {
    console.log(`\nRunning Level with the ${fixture} fixture`);
    metro = start(process.execPath, [expoCli, 'start', '--dev-client', '--localhost', '--port', String(port)], {
      ...process.env,
      CI: '1',
      EXPO_PUBLIC_LEVEL_FIXTURE: fixture,
      EXPO_PUBLIC_LEVEL_TEST_RUN: testRun,
    });
    await waitForMetro(metro.child, port);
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
    for (const flow of flows) {
      interrupt.signal.throwIfAborted();
      const label = `${flow} (${fixture})`;
      const { finished } = start('maestro', ['--device', device, 'test', ...parameters, `.maestro/${flow}.yaml`]);
      if ((await finished) !== 0) {
        results.set(label, interrupt.signal.aborted ? 'CANCELED' : 'FAIL');
        throw new Error(`Maestro failed in ${label}.`);
      }
      results.set(label, 'PASS');
    }
  } finally {
    metro?.child.kill();
    await metro?.finished;
    try {
      adb('-s', device, 'reverse', '--remove', socket);
    } catch {
      console.warn(`Unable to remove ADB reverse mapping ${socket} on ${device}.`);
    }
  }
}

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

  for (const fixture of fixtures) {
    await runFixture(device, fixture);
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
  console.log('\nMaestro summary');
  for (const { fixture, flows } of fixtures) {
    for (const flow of flows) {
      const label = `${flow} (${fixture})`;
      console.log(`  ${(results.get(label) ?? 'NOT RUN').padEnd(8)} ${label}`);
    }
  }
}

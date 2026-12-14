import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';

import { createSpeedSession, observeFocusedSpeed } from '../src/speed/session.ts';

const granted = { granted: true, canAskAgain: true, status: 'granted' };
const undecided = { granted: false, canAskAgain: true, status: 'undetermined' };
const denied = { granted: false, canAskAgain: true, status: 'denied' };
const blocked = { ...denied, canAskAgain: false };

function speedTest({ permission = granted, ...overrides } = {}) {
  const states = [];
  const watches = [];
  const deadlines = new Map();
  let now = 10_000;
  const requests = { prompt: 0, settings: 0 };
  const location = {
    supported: true,
    getPermission: async () => permission,
    requestPermission: async () => { requests.prompt += 1; return permission; },
    openSettings: async () => { requests.settings += 1; },
    getUnavailableReason: async () => null,
    async watch(receive, fail) {
      const watch = { receive, fail, removed: false };
      watches.push(watch);
      return { remove() { watch.removed = true; } };
    },
    ...overrides,
  };
  const clock = {
    now: () => now,
    schedule(callback, delayMs) {
      deadlines.set(callback, now + delayMs);
      return () => deadlines.delete(callback);
    },
  };
  const session = createSpeedSession(location, clock);
  return {
    session,
    focus: (observer = (state) => states.push(state)) => session.observe(observer),
    blur: () => session.observe(null),
    state: () => states.at(-1),
    setPermission: (next) => { permission = next; },
    advance(delayMs) {
      now += delayMs;
      for (const [callback, deadline] of deadlines) {
        if (deadline <= now) {
          deadlines.delete(callback);
          callback();
        }
      }
    },
    emit: (speed, age = 0) => watches.at(-1).receive({ speed, accuracy: 9, timestamp: now - age }),
    watches,
    requests,
  };
}

test('permission starts on activation, retries only on request, and the granted tile cannot restart the watch', async () => {
  const app = speedTest({ permission: undecided });
  app.focus();
  await setImmediate();
  assert.deepEqual(app.state(), { status: 'permission', action: 'enable' });
  assert.deepEqual(app.requests, { prompt: 0, settings: 0 });
  assert.equal(app.watches.length, 0);

  app.setPermission(denied);
  app.session.requestAccess();
  app.session.requestAccess();
  await setImmediate();
  assert.deepEqual(app.state(), { status: 'permission', action: 'retry' });
  assert.equal(app.requests.prompt, 1);

  app.setPermission(granted);
  app.session.requestAccess();
  await setImmediate();
  assert.equal(app.state().status, 'waiting');
  assert.equal(app.watches.length, 1);
  app.session.requestAccess();
  app.emit(10);
  app.session.requestAccess();
  await setImmediate();
  assert.equal(app.state().status, 'live');
  assert.deepEqual(app.requests, { prompt: 2, settings: 0 });
  assert.equal(app.watches.length, 1);
});

test('blocked permission opens settings once and regaining focus picks up the grant', async () => {
  const app = speedTest({ permission: blocked });
  app.focus();
  await setImmediate();
  assert.deepEqual(app.state(), { status: 'permission', action: 'settings' });
  app.session.requestAccess();
  await setImmediate();
  assert.deepEqual(app.requests, { prompt: 0, settings: 1 });

  app.blur();
  app.setPermission(granted);
  app.focus();
  await setImmediate();
  assert.equal(app.state().status, 'waiting');
  assert.equal(app.watches.length, 1);
});

test('disabled services and failed watches show INOP and a later active dashboard retries', async () => {
  let enabled = false;
  const app = speedTest({ getUnavailableReason: async () => enabled ? null : 'location-disabled' });
  app.focus();
  await setImmediate();
  assert.deepEqual(app.state(), { status: 'unavailable', reason: 'location-disabled' });
  assert.equal(app.watches.length, 0);

  app.blur();
  enabled = true;
  app.focus();
  await setImmediate();
  const watch = app.watches[0];
  watch.fail();
  assert.deepEqual(app.state(), { status: 'unavailable', reason: 'watch-failed' });
  assert.equal(watch.removed, true);
  app.emit(10);
  assert.equal(app.state().status, 'unavailable');
});

test('closing Android Quick Settings rechecks location while AppState stays active', async () => {
  let enabled = false;
  const app = speedTest({ getUnavailableReason: async () => enabled ? null : 'location-disabled' });
  const listeners = new Map();
  const appState = {
    currentState: 'active',
    addEventListener(event, listener) {
      listeners.set(event, listener);
      return { remove: () => listeners.delete(event) };
    },
  };
  const states = [];
  const stop = observeFocusedSpeed(app.session, appState, (state) => states.push(state), 'android');
  await setImmediate();
  assert.deepEqual(states.at(-1), { status: 'unavailable', reason: 'location-disabled' });

  listeners.get('blur')();
  enabled = true;
  listeners.get('focus')();
  await setImmediate();
  assert.equal(app.watches.length, 1);
  app.emit(10);
  assert.equal(states.at(-1).status, 'live');
  assert.equal(app.requests.prompt, 0);

  listeners.get('blur')();
  assert.equal(app.watches[0].removed, true);
  enabled = false;
  listeners.get('focus')();
  await setImmediate();
  assert.deepEqual(states.at(-1), { status: 'unavailable', reason: 'location-disabled' });
  stop();
  assert.equal(listeners.size, 0);
});

test('an expired fix hides the reading and breaks trend, while statistics survive expiry and remount', async () => {
  const app = speedTest();
  app.focus();
  await setImmediate();
  app.advance(1_000);
  app.emit(10, 500);
  app.advance(9_499);
  assert.equal(app.state().status, 'live');
  app.advance(1);
  assert.equal(app.state().status, 'waiting');
  app.emit(null);
  assert.equal(app.state().status, 'waiting');
  app.emit(20);
  assert.deepEqual(app.state().reading, { speed: 72, average: 54, maximum: 72, trend: null, accuracy: 9 });

  app.blur();
  assert.equal(app.watches[0].removed, true);
  app.emit(99);
  app.advance(30_000);
  app.focus();
  await setImmediate();
  app.emit(5, 1);
  assert.equal(app.state().status, 'waiting');
  app.emit(5);
  assert.deepEqual(app.state().reading, { speed: 18, average: 42, maximum: 72, trend: null, accuracy: 9 });

  const relaunch = speedTest();
  relaunch.focus();
  await setImmediate();
  relaunch.emit(5);
  assert.equal(relaunch.state().reading.average, 18);
  assert.equal(relaunch.state().reading.maximum, 18);
});

test('leaving during the permission check prevents the superseded dashboard from watching', async () => {
  const permissionCheck = Promise.withResolvers();
  const app = speedTest({ getPermission: () => permissionCheck.promise });
  app.focus();
  await setImmediate();
  app.blur();
  permissionCheck.resolve(granted);
  await setImmediate();
  assert.equal(app.watches.length, 0);
});

test('a later watch waits for a pending native watch to finish and release', async () => {
  const firstWatch = Promise.withResolvers();
  let starts = 0;
  let removes = 0;
  let firstReceive;
  const app = speedTest({
    async watch(receive) {
      starts += 1;
      if (starts === 1) {
        firstReceive = receive;
        await firstWatch.promise;
      } else {
        assert.equal(removes, 1);
      }
      return { remove: () => { removes += 1; } };
    },
  });
  app.focus();
  await setImmediate();
  app.blur();
  app.focus();
  firstReceive({ speed: 10, accuracy: 9, timestamp: 10_000 });
  await setImmediate();
  assert.equal(starts, 1);
  assert.equal(app.state().status, 'waiting');

  firstWatch.resolve();
  await setImmediate();
  assert.equal(starts, 2);
  assert.equal(removes, 1);
});

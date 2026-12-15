import assert from 'node:assert/strict';
import { test } from 'node:test';

import { rudderBias } from '../src/footwell/motion.ts';
import { startFocusedLevelSession, startLevelSession } from '../src/level/session.ts';

const FLAT = { x: 0, y: 0, z: 1 };

function openSession({ isAvailable = async () => true, subscribeError = false } = {}) {
  const states = [];
  const deadlines = new Set();
  let receive;
  let releases = 0;
  const stop = startLevelSession({
    platform: 'android',
    sensor: {
      isAvailable,
      subscribe(listener) {
        if (subscribeError) {
          throw new Error('Subscription failed');
        }
        receive = listener;
        return () => {
          releases += 1;
        };
      },
    },
    schedule(callback) {
      deadlines.add(callback);
      return () => deadlines.delete(callback);
    },
    report: (state) => states.push(state),
  });
  return {
    states,
    statuses: () => states.map(({ status }) => status),
    releases: () => releases,
    subscribed: () => Boolean(receive),
    emit: (sample) => receive(sample),
    expire: () => {
      assert.equal(deadlines.size, 1);
      for (const callback of [...deadlines]) {
        callback();
      }
    },
    stop: () => {
      stop();
      assert.equal(deadlines.size, 0);
    },
  };
}

test('availability is checked before listening and missing hardware is unavailable', async () => {
  const availability = Promise.withResolvers();
  const session = openSession({ isAvailable: () => availability.promise });
  assert.deepEqual(session.statuses(), ['waiting']);
  assert.equal(session.subscribed(), false);
  availability.resolve(false);
  await availability.promise;
  assert.deepEqual(session.statuses(), ['waiting', 'unavailable']);
  assert.equal(session.states.at(-1).reason, 'no-sensor');
  assert.equal(session.subscribed(), false);
  session.stop();
});

test('a failed availability check or subscription reports unavailable', async () => {
  const failedCheck = openSession({
    isAvailable: async () => {
      throw new Error('Hardware check failed');
    },
  });
  const failedSubscription = openSession({ subscribeError: true });
  await Promise.resolve();
  for (const session of [failedCheck, failedSubscription]) {
    assert.deepEqual(session.statuses(), ['waiting', 'unavailable']);
    assert.equal(session.states.at(-1).reason, undefined);
    session.stop();
  }
});

test('missing samples expire and fresh readings recover without the stale filter history', async () => {
  const session = openSession();
  await Promise.resolve();
  session.expire();
  session.emit({ x: 1, y: 0, z: 0 });
  assert.equal(rudderBias(session.states.at(-1)), 1);
  session.emit({ x: 0, y: 0, z: NaN });
  session.expire();
  assert.equal(rudderBias(session.states.at(-1)), 0);
  session.emit(FLAT);
  assert.deepEqual(session.statuses(), ['waiting', 'unavailable', 'live', 'unavailable', 'live']);
  assert.equal(session.states.at(-1).reading.roll, 0);
  session.stop();
});

test('stopping prevents subscriptions after a late availability result', async () => {
  const availability = Promise.withResolvers();
  const session = openSession({ isAvailable: () => availability.promise });
  session.stop();
  availability.resolve(true);
  await availability.promise;
  assert.equal(session.subscribed(), false);
  assert.deepEqual(session.statuses(), ['waiting']);
});

test('stopping removes the active listener and ignores samples already dispatched', async () => {
  const session = openSession();
  await Promise.resolve();
  session.emit(FLAT);
  session.stop();
  session.emit(FLAT);
  assert.equal(session.releases(), 1);
  assert.deepEqual(session.statuses(), ['waiting', 'live']);
});

test('a focused route releases the sensor on background and blur, then starts fresh on resume', async () => {
  const states = [];
  const appListeners = new Set();
  const sensorListeners = new Set();
  const deadlines = new Set();
  let availabilityChecks = 0;
  const appState = {
    currentState: 'background',
    addEventListener(event, listener) {
      assert.equal(event, 'change');
      appListeners.add(listener);
      return { remove: () => appListeners.delete(listener) };
    },
  };
  function moveAppTo(state) {
    appState.currentState = state;
    for (const listener of appListeners) {
      listener(state);
    }
  }
  const blur = startFocusedLevelSession(
    {
      platform: 'android',
      sensor: {
        async isAvailable() {
          availabilityChecks += 1;
          return true;
        },
        subscribe(listener) {
          sensorListeners.add(listener);
          return () => sensorListeners.delete(listener);
        },
      },
      schedule(callback) {
        deadlines.add(callback);
        return () => deadlines.delete(callback);
      },
      report: (state) => states.push(state),
    },
    appState,
  );
  assert.equal(availabilityChecks, 0);

  moveAppTo('active');
  moveAppTo('active');
  await Promise.resolve();
  assert.equal(availabilityChecks, 1);
  assert.equal(sensorListeners.size, 1);
  const [firstReading] = sensorListeners;
  firstReading({ x: 1, y: 0, z: 0 });
  assert.equal(states.at(-1).reading.roll, 90);

  moveAppTo('background');
  assert.equal(sensorListeners.size, 0);
  assert.equal(deadlines.size, 0);
  firstReading(FLAT);
  assert.equal(states.at(-1).status, 'waiting');

  moveAppTo('active');
  assert.equal(states.at(-1).status, 'waiting');
  await Promise.resolve();
  assert.equal(availabilityChecks, 2);
  assert.equal(sensorListeners.size, 1);
  const [resumedReading] = sensorListeners;
  resumedReading(FLAT);
  assert.equal(states.at(-1).reading.roll, 0);

  const [queuedAppEvent] = appListeners;
  blur();
  assert.equal(appListeners.size, 0);
  assert.equal(sensorListeners.size, 0);
  assert.equal(states.at(-1).status, 'waiting');
  assert.equal(deadlines.size, 0);
  queuedAppEvent('active');
  assert.equal(availabilityChecks, 2);
});

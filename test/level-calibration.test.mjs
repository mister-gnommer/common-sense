import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createCalibrationStore, relativeTilt } from '../src/level/calibration.ts';
import { scopeOffset, vialOffset } from '../src/level/presentation.ts';

const FIRST_POSE = { roll: 4.012345, pitch: -2.098765, inclination: 4.51 };
const SECOND_POSE = { roll: FIRST_POSE.roll + 3, pitch: FIRST_POSE.pitch + 4, inclination: 7.27 };

function memoryStorage(initial) {
  let record = initial;
  return { read: () => record, write: (value) => { record = value; } };
}

test('a fresh or invalid record uses the default reference with empty slots', () => {
  for (const record of [undefined, '{invalid']) {
    const store = createCalibrationStore(memoryStorage(record));
    const { calibration, select } = store.getState();
    assert.deepEqual(calibration, { active: 'DEF', offsets: { USR: null, M1: null, M2: null, M3: null } });
    assert.strictEqual(relativeTilt(SECOND_POSE, calibration), SECOND_POSE);
    select('M3');
    assert.strictEqual(store.getState().calibration, calibration);
  }
});

test('slots keep the captured offsets and selection across reload and clear', () => {
  const storage = memoryStorage();
  const store = createCalibrationStore(storage);
  const { zero, save, select } = store.getState();
  assert.equal(zero(FIRST_POSE), true);
  assert.equal(save('M2'), true);
  assert.equal(store.getState().calibration.active, 'USR');
  select('M2');

  // Capture against the unadjusted reading while a saved reference is active.
  zero(SECOND_POSE);
  assert.deepEqual(relativeTilt(SECOND_POSE, store.getState().calibration), { roll: 0, pitch: 0, inclination: 0 });
  save('M1');
  select('DEF');
  save('M1');
  select('M2');

  // A new store sees the original slot, the overwritten slot, and the most recent user zero.
  const relaunched = createCalibrationStore(storage);
  assert.deepEqual(relaunched.getState().calibration, {
    active: 'M2',
    offsets: {
      USR: { roll: SECOND_POSE.roll, pitch: SECOND_POSE.pitch },
      M1: { roll: 0, pitch: 0 },
      M2: { roll: FIRST_POSE.roll, pitch: FIRST_POSE.pitch },
      M3: null,
    },
  });
  relaunched.getState().select('DEF');
  relaunched.getState().select('M2');
  assert.equal(relaunched.getState().calibration.active, 'M2');
});

test('a custom reference centers the captured pose and uses the signed difference on each gauge', () => {
  const store = createCalibrationStore(memoryStorage());
  store.getState().zero(FIRST_POSE);
  const { calibration } = store.getState();
  const centered = relativeTilt(FIRST_POSE, calibration);
  assert.deepEqual(scopeOffset(centered), { x: 0, y: 0 });
  assert.equal(vialOffset(centered.roll), 0);
  assert.equal(vialOffset(centered.pitch), 0);

  const adjusted = relativeTilt(SECOND_POSE, calibration);
  assert.deepEqual(adjusted, { roll: 3, pitch: 4, inclination: 5 });
  assert.deepEqual(scopeOffset(adjusted), { x: 0.6, y: -0.8 });
  assert.equal(vialOffset(adjusted.roll), 0.2);
  assert.equal(vialOffset(adjusted.pitch), 4 / 15);
});

test('an invalid active slot falls back to default while keeping other valid slots', () => {
  const read = () => '{"active":"M1","offsets":{"M1":{"roll":999,"pitch":0},"M2":{"roll":0,"pitch":0}}}';
  const store = createCalibrationStore({ read, write: () => {} });
  assert.deepEqual(store.getState().calibration, {
    active: 'DEF', offsets: { USR: null, M1: null, M2: { roll: 0, pitch: 0 }, M3: null },
  });
});

test('storage failures keep the last calibration and protect unreadable records from overwrite', () => {
  const storage = memoryStorage();
  let writable = true;
  const store = createCalibrationStore({
    read: storage.read,
    write(record) {
      if (!writable) {
        throw new Error('disk write failed');
      }
      storage.write(record);
    },
  });
  store.getState().zero(FIRST_POSE);
  const { calibration } = store.getState();
  writable = false;
  assert.equal(store.getState().save('M2'), false);
  assert.strictEqual(store.getState().calibration, calibration);
  assert.deepEqual(createCalibrationStore(storage).getState().calibration, calibration);

  writable = true;
  const unreadable = createCalibrationStore({
    read() { throw new Error('disk read failed'); },
    write: storage.write,
  });
  assert.equal(unreadable.getState().zero(SECOND_POSE), false);
  assert.deepEqual(createCalibrationStore(storage).getState().calibration, calibration);
});

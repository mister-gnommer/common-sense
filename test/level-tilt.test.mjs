import assert from 'node:assert/strict';
import { test } from 'node:test';

import { updateTilt } from '../src/level/tilt.ts';

function assertAngle(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.00001, `expected ${expected}°, got ${actual}°`);
}

test('a horizontal phone reads zero from either face', () => {
  for (const z of [-1, 1]) {
    const { reading } = updateTilt({ x: 0, y: 0, z }, 'android');
    assertAngle(reading.roll, 0);
    assertAngle(reading.pitch, 0);
    assertAngle(reading.inclination, 0);
  }
});

test('each raised or lowered edge produces the same signed reading on Android and iOS', () => {
  const flatComponent = Math.sqrt(0.75);
  for (const sign of [-1, 1]) {
    for (const platform of ['android', 'ios']) {
      const polarity = platform === 'android' ? 1 : -1;
      const edgeComponent = sign * 0.5 * polarity;
      const z = flatComponent * polarity;
      const roll = updateTilt({ x: edgeComponent, y: 0, z }, platform).reading;
      const pitch = updateTilt({ x: 0, y: edgeComponent, z }, platform).reading;
      assertAngle(roll.roll, sign * 30);
      assertAngle(roll.pitch, 0);
      assertAngle(pitch.roll, 0);
      assertAngle(pitch.pitch, sign * 30);
      assertAngle(roll.inclination, 30);
      assertAngle(pitch.inclination, 30);
    }
  }
});

test('the first valid sample gives the full diagonal tilt and later motion is smoothed', () => {
  const sample = { x: 0.5, y: -0.5, z: Math.SQRT1_2 };
  const first = updateTilt(sample, 'android');
  assert.deepEqual(first.vector, sample);
  assertAngle(first.reading.roll, 30);
  assertAngle(first.reading.pitch, -30);
  assertAngle(first.reading.inclination, 45);

  const second = updateTilt({ x: 0, y: 0, z: 1 }, 'android', first.vector);
  assert.ok(second.reading.inclination > 0 && second.reading.inclination < 45);
});

test('samples without a meaningful acceleration vector do not become readings', () => {
  for (const x of [0, 0.0001, NaN, Infinity]) {
    assert.equal(updateTilt({ x, y: 0, z: 0 }, 'android'), null);
  }
});

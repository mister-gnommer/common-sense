import assert from 'node:assert/strict';
import { test } from 'node:test';

import { speedTapeCenter, speedTapeTicks } from '../src/speed/presentation.ts';

test('a slower scale tick moves past the fixed pointer as speed crosses its value', () => {
  const approach = speedTapeTicks(99.5).find(({ value }) => value === 100);
  const centered = speedTapeTicks(100).find(({ value }) => value === 100);
  const passed = speedTapeTicks(100.5).find(({ value }) => value === 100);
  assert.ok(approach.y < speedTapeCenter);
  assert.equal(centered.y, speedTapeCenter);
  assert.ok(passed.y > speedTapeCenter);
  assert.equal(centered.major, true);
  assert.equal(speedTapeTicks(100).find(({ value }) => value === 105).major, false);
});

test('a stopped phone centers zero and hides all negative ticks', () => {
  const ticks = speedTapeTicks(0);
  assert.deepEqual(ticks[0], { value: 0, y: speedTapeCenter, major: true });
  assert.ok(ticks.every(({ value, y }) => value >= 0 && y <= speedTapeCenter));
});

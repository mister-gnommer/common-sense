import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatAngle, scopeGraduations, scopeOffset, supportsAndroidLevelDisplay, vialOffset } from '../src/level/presentation.ts';

test('Android readings are available on a narrow portrait display', () => {
  assert.equal(supportsAndroidLevelDisplay({ width: 599, height: 900 }), true);
  assert.equal(supportsAndroidLevelDisplay({ width: 600, height: 900 }), false);
  assert.equal(supportsAndroidLevelDisplay({ width: 900, height: 599 }), false);
});

test('the live dot lands on the marked degree rings on both scope sizes', () => {
  for (const rimRadius of [54, 130]) {
    const marks = scopeGraduations(rimRadius);
    assert.deepEqual(marks.map(({ degrees }) => degrees), [1, 2, 3]);
    for (const { degrees, radius } of marks) {
      const { x, y } = scopeOffset({ roll: degrees, pitch: 0, inclination: degrees });
      assert.equal(Math.hypot(x, y) * rimRadius, radius);
    }
    assert.equal(marks.at(-1).radius, rimRadius);
  }
});

test('the scope moves toward the raised edge and reaches the rim at three degrees', () => {
  const roll = { roll: 1.5, pitch: 0, inclination: 1.5 };
  const pitch = { roll: 0, pitch: 3, inclination: 3 };
  assert.equal(scopeOffset(roll).x, 0.5);
  assert.deepEqual(scopeOffset(pitch), { x: 0, y: -1 });
  assert.equal(scopeOffset({ roll: -6, pitch: 0, inclination: 6 }).x, -1);
});

test('a steep diagonal stays on the rim in the original direction', () => {
  const { x, y } = scopeOffset({ roll: 6, pitch: 8, inclination: 10 });
  assert.equal(x, 0.6);
  assert.equal(y, -0.8);
  assert.equal(Math.hypot(x, y), 1);
});

test('each vial has its own wider travel and the displayed reading is preserved', () => {
  assert.equal(vialOffset(6), 0.4);
  assert.equal(vialOffset(15), 1);
  assert.equal(vialOffset(-18), -1);
  assert.equal(formatAngle(-18, 'en'), '−18.0');
});

test('English and Polish use the expected sign and the locale decimal separator', () => {
  const readings = [1.2, -2.3, -0.01];
  assert.deepEqual(readings.map((value) => formatAngle(value, 'en')), ['+1.2', '−2.3', '0.0']);
  assert.deepEqual(readings.map((value) => formatAngle(value, 'pl')), ['+1,2', '−2,3', '0,0']);
  assert.equal(formatAngle(2.57, 'pl', false), '2,6');
});

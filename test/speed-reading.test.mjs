import assert from 'node:assert/strict';
import { test } from 'node:test';

import { emptySpeedTotals, formatSpeedNumber, readSpeedFix, recordSpeed } from '../src/speed/reading.ts';

const sample = { timestamp: 10_000, speed: 13, accuracy: 9 };

test('converts device speed without rounding and accepts zero without accuracy', () => {
  const fix = readSpeedFix(sample, 10_000, 0);
  assert.ok(Math.abs(fix.speed - 46.8) < 1e-9);
  assert.equal(formatSpeedNumber(fix.speed), '47');
  assert.equal(fix.accuracy, 9);
  assert.deepEqual(readSpeedFix({ ...sample, speed: 0, accuracy: -1 }, 19_999, 0), {
    timestamp: 10_000, speed: 0, accuracy: null,
  });
});

test('rejects invalid speeds and future, expired, repeated, or out-of-order fixes', () => {
  for (const speed of [null, undefined, -1, NaN, Infinity]) {
    assert.equal(readSpeedFix({ ...sample, speed }, 10_000, 0), null);
  }
  assert.equal(readSpeedFix(sample, 9_999, 0), null);
  assert.equal(readSpeedFix(sample, 20_000, 0), null);
  assert.equal(readSpeedFix(sample, 10_001, 10_000), null);
  assert.equal(readSpeedFix(sample, 10_002, 10_001), null);
});

test('session totals include stops and the trend follows changes of at least one km/h', () => {
  const first = recordSpeed(emptySpeedTotals, 36, 9, null);
  const peak = recordSpeed(first.totals, 72, 9, 36);
  const stopped = recordSpeed(peak.totals, 0, null, 72);
  assert.equal(first.reading.trend, null);
  assert.equal(peak.reading.trend, 'up');
  assert.deepEqual(stopped.reading, { speed: 0, maximum: 72, average: 36, accuracy: null, trend: 'down' });

  const jitter = recordSpeed(stopped.totals, 0.9, null, 0);
  const recovered = recordSpeed(jitter.totals, 18, null, null);
  assert.equal(jitter.reading.trend, null);
  assert.equal(recovered.reading.trend, null);
  assert.equal(recovered.reading.maximum, 72);
});

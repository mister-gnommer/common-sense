export const SPEED_FIX_MAX_AGE_MS = 10_000;
const MPS_TO_KPH = 3.6;

export type SpeedSample = {
  timestamp: number;
  speed: number | null;
  accuracy: number | null;
};

type SpeedFix = Omit<SpeedSample, 'speed'> & { speed: number };

export type SpeedReading = {
  speed: number;
  maximum: number;
  average: number;
  accuracy: number | null;
  trend: 'up' | 'down' | null;
};

type SpeedTotals = { count: number; sum: number; maximum: number };

export const emptySpeedTotals: SpeedTotals = { count: 0, sum: 0, maximum: 0 };

export function formatSpeedNumber(value: number): string {
  return value.toFixed(0);
}

/** Accepts an ordered, fresh location fix and converts its speed to km/h. */
export function readSpeedFix(sample: SpeedSample, now: number, lastTimestamp: number): SpeedFix | null {
  const age = now - sample.timestamp;
  if (!Number.isFinite(age) || age < 0 || age >= SPEED_FIX_MAX_AGE_MS || sample.timestamp <= lastTimestamp) {
    return null;
  }
  if (typeof sample.speed !== 'number' || sample.speed < 0) {
    return null;
  }
  const speed = sample.speed * MPS_TO_KPH;
  if (!Number.isFinite(speed)) {
    return null;
  }
  const accuracy = sample.accuracy;
  return {
    timestamp: sample.timestamp,
    speed,
    accuracy: typeof accuracy === 'number' && Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : null,
  };
}

/** Adds a fix to the app-run totals and compares it with the previous live reading. */
export function recordSpeed(
  totals: SpeedTotals,
  speed: number,
  accuracy: number | null,
  previousSpeed: number | null,
): { totals: SpeedTotals; reading: SpeedReading } {
  const count = totals.count + 1;
  const sum = totals.sum + speed;
  const maximum = Math.max(totals.maximum, speed);
  const change = previousSpeed === null ? 0 : speed - previousSpeed;
  let trend: SpeedReading['trend'] = null;
  if (change >= 1) {
    trend = 'up';
  } else if (change <= -1) {
    trend = 'down';
  }
  return { totals: { count, sum, maximum }, reading: { speed, maximum, average: sum / count, accuracy, trend } };
}

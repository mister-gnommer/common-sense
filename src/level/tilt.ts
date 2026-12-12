export type AccelerationVector = {
  x: number;
  y: number;
  z: number;
};

export type MotionPlatform = 'android' | 'ios';

export type Tilt = {
  roll: number;
  pitch: number;
  inclination: number;
};

const SMOOTHING = 0.15;
const MIN_ACCELERATION = 0.001;
const DEGREES_PER_RADIAN = 180 / Math.PI;

/**
 * Filters a native sample and measures the plane of the phone relative to horizontal.
 * @param sample raw acceleration in g
 * @param platform native sensor convention
 * @param previous last filtered vector from this session
 */
export function updateTilt(
  sample: AccelerationVector,
  platform: MotionPlatform,
  previous: AccelerationVector | null = null,
) {
  const magnitude = Math.hypot(sample.x, sample.y, sample.z);
  if (!Number.isFinite(magnitude) || magnitude < MIN_ACCELERATION) {
    return null;
  }

  // Android reports proper acceleration while Core Motion reports the opposite polarity.
  const polarity = platform === 'android' ? 1 : -1;
  const current = { x: polarity * sample.x, y: polarity * sample.y, z: polarity * sample.z };
  let vector = current;
  if (previous) {
    const filtered = {
      x: previous.x * (1 - SMOOTHING) + current.x * SMOOTHING,
      y: previous.y * (1 - SMOOTHING) + current.y * SMOOTHING,
      z: previous.z * (1 - SMOOTHING) + current.z * SMOOTHING,
    };
    if (Math.hypot(filtered.x, filtered.y, filtered.z) >= MIN_ACCELERATION) {
      vector = filtered;
    }
  }

  const { x, y, z } = vector;
  const reading: Tilt = {
    roll: Math.atan2(x, Math.hypot(y, z)) * DEGREES_PER_RADIAN,
    pitch: Math.atan2(y, Math.hypot(x, z)) * DEGREES_PER_RADIAN,
    inclination: Math.atan2(Math.hypot(x, y), Math.abs(z)) * DEGREES_PER_RADIAN,
  };
  return { vector, reading };
}

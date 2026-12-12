import type { Tilt } from './tilt.ts';

const SCOPE_RANGE = 3;
const VIAL_RANGE = 15;

/** Limits Android readings to portrait phone displays where the sensor axes match the instrument. */
export function supportsAndroidLevelDisplay({ width, height }: { width: number; height: number }): boolean {
  return width < height && width < 600;
}

const degreeFormats = {
  en: new Intl.NumberFormat('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  pl: new Intl.NumberFormat('pl', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
};

function scopeFraction(degrees: number) {
  return Math.min(degrees / SCOPE_RANGE, 1);
}

/** Places every engraved degree mark on the same scale used by the live dot. */
export function scopeGraduations(rimRadius: number) {
  return Array.from({ length: SCOPE_RANGE }, (_, index) => {
    const degrees = index + 1;
    return { degrees, radius: scopeFraction(degrees) * rimRadius };
  });
}

/**
 * Positions the scope dot in screen coordinates, preserving direction past the rim.
 * @returns signed fractions of the radius on each screen axis
 */
export function scopeOffset({ roll, pitch, inclination }: Tilt) {
  const direction = Math.hypot(roll, pitch);
  if (direction === 0) {
    return { x: 0, y: 0 };
  }
  const radius = scopeFraction(inclination);
  return { x: (roll / direction) * radius, y: (-pitch / direction) * radius };
}

/** Expresses one axis as a signed fraction of the vial's center-to-end travel. */
export function vialOffset(degrees: number) {
  return Math.max(-1, Math.min(degrees / VIAL_RANGE, 1));
}

/**
 * Formats the number separately from its unit so accessible labels can spell out degrees.
 * @param signed whether positive readings carry a plus sign
 */
export function formatAngle(degrees: number, locale: string, signed = true) {
  const magnitude = Math.abs(degrees);
  const formatter = locale === 'pl' ? degreeFormats.pl : degreeFormats.en;
  const digits = formatter.format(magnitude);
  if (magnitude < 0.05) {
    return digits;
  }
  if (degrees < 0) {
    return `−${digits}`;
  }
  return signed ? `+${digits}` : digits;
}

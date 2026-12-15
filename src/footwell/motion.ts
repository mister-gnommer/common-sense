import type { LevelState } from '../level/session.ts';

/** Maps the fresh, uncalibrated Level reading to the rudder travel range. */
export function rudderBias(state: LevelState): number {
  return state.status === 'live' ? Math.min(1, Math.max(-1, state.reading.roll / 6)) : 0;
}

/** Blends the alternating pedal stroke toward the hold selected by physical roll. */
export function pedalPress(time: number, bias: number, left: boolean): number {
  'worklet';
  const idle = (1 - Math.cos((time / 800 + Number(!left)) * Math.PI)) / 2;
  const hold = left ? Math.max(0, -bias) : Math.max(0, bias);
  return idle * (1 - Math.abs(bias)) + hold;
}

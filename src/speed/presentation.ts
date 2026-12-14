export const speedTapeCenter = 60;

type SpeedTick = { value: number; y: number; major: boolean };

/** Places nearby ticks on the handoff's 24-unit-per-10-km/h scale. */
export function speedTapeTicks(speed: number): SpeedTick[] {
  const base = Math.floor(speed / 5) * 5;
  return Array.from({ length: 11 }, (_, index) => {
    const value = base + (index - 5) * 5;
    return { value, y: speedTapeCenter + (speed - value) * 2.4, major: value % 10 === 0 };
  }).filter((tick) => tick.value >= 0);
}

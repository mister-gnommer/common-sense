import type { SpeedLocation } from './session';

/** Supplies predictable position updates to the real Speed session in Maestro. */
export function createSpeedFixture(name: string | undefined): SpeedLocation | null {
  if (name !== 'live' && name !== 'waiting' && name !== 'unavailable') {
    return null;
  }
  let granted = name !== 'waiting';
  return {
    supported: true,
    async getPermission() {
      return { granted, canAskAgain: true, status: granted ? 'granted' : 'undetermined' };
    },
    async requestPermission() {
      granted = true;
      return { granted, canAskAgain: true, status: 'granted' };
    },
    async openSettings() {},
    async getUnavailableReason() {
      return name === 'unavailable' ? 'location-disabled' : null;
    },
    async watch(receive) {
      if (name !== 'live') {
        return { remove() {} };
      }
      // 72, 0, and 36 km/h produce a stable mean of 36 as the final speed repeats.
      const readings = [20, 0];
      const timer = setInterval(() => {
        receive({ timestamp: Date.now(), speed: readings.shift() ?? 10, accuracy: 9 });
      }, 500);
      return { remove: () => clearInterval(timer) };
    },
  };
}

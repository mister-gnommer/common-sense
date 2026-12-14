import type { AppState } from 'react-native';

import { emptySpeedTotals, readSpeedFix, recordSpeed, SPEED_FIX_MAX_AGE_MS, type SpeedReading, type SpeedSample } from './reading.ts';

type Permission = { granted: boolean; canAskAgain: boolean; status: string };
type LocationUnavailable = 'no-location' | 'location-disabled';

export type SpeedState =
  | { status: 'waiting' }
  | { status: 'permission'; action: 'enable' | 'retry' | 'settings' }
  | { status: 'unavailable'; reason: LocationUnavailable | 'watch-failed' }
  | { status: 'live'; reading: SpeedReading };

export type SpeedLocation = {
  supported: boolean;
  getPermission: () => Promise<Permission>;
  requestPermission: () => Promise<Permission>;
  openSettings: () => Promise<void>;
  getUnavailableReason: () => Promise<LocationUnavailable | null>;
  watch: (receive: (sample: SpeedSample) => void, fail: () => void) => Promise<{ remove(): void }>;
};

type SpeedClock = {
  now: () => number;
  schedule: (callback: () => void, delayMs: number) => () => void;
};

type Observer = (state: SpeedState) => void;
type SpeedSession = { observe: (observer: Observer | null) => void; requestAccess: () => void };

export const speedWaiting: SpeedState = { status: 'waiting' };

/** Observes Speed while the dashboard is focused, including Android window focus changes. */
export function observeFocusedSpeed(
  session: SpeedSession,
  appState: Pick<typeof AppState, 'addEventListener' | 'currentState'>,
  report: Observer,
  platform: string,
): () => void {
  let windowFocused = true;
  function sync(): void {
    session.observe(appState.currentState === 'active' && windowFocused ? report : null);
  }

  const subscriptions = [appState.addEventListener('change', sync)];
  if (platform === 'android') {
    // The notification shade changes window focus without changing AppState.
    subscriptions.push(
      appState.addEventListener('blur', () => {
        windowFocused = false;
        sync();
      }),
      appState.addEventListener('focus', () => {
        windowFocused = true;
        sync();
      }),
    );
  }
  sync();

  return () => {
    for (const subscription of subscriptions) {
      subscription.remove();
    }
    session.observe(null);
  };
}

/** Keeps one foreground watch and keeps the statistics for the lifetime of the app process. */
export function createSpeedSession(location: SpeedLocation, clock: SpeedClock): SpeedSession {
  let totals = emptySpeedTotals;
  let observer: Observer | null = null;
  let generation = 0;
  let pending = Promise.resolve();
  let permission: Permission | null = null;
  let subscription: { remove(): void } | undefined;
  let cancelExpiry: (() => void) | undefined;

  /** Stops the watch and deadline but preserves the app-run statistics. */
  function releaseWatch(): void {
    cancelExpiry?.();
    cancelExpiry = undefined;
    subscription?.remove();
    subscription = undefined;
  }

  /** A superseded native watch must settle and be removed before its replacement starts. */
  async function start(report: Observer, run: number): Promise<void> {
    if (run !== generation) {
      return;
    }
    if (!location.supported) {
      report({ status: 'unavailable', reason: 'no-location' });
      return;
    }

    let failed = false;
    function fail(): void {
      if (run === generation && !failed) {
        failed = true;
        releaseWatch();
        report({ status: 'unavailable', reason: 'watch-failed' });
      }
    }

    try {
      const access = await location.getPermission();
      if (run !== generation) {
        return;
      }
      if (!access.granted) {
        permission = access;
        let action: 'enable' | 'retry' | 'settings' = 'settings';
        if (access.canAskAgain) {
          action = access.status === 'undetermined' ? 'enable' : 'retry';
        }
        report({ status: 'permission', action });
        return;
      }

      const unavailable = await location.getUnavailableReason();
      if (run !== generation) {
        return;
      }
      if (unavailable) {
        report({ status: 'unavailable', reason: unavailable });
        return;
      }

      const startedAt = clock.now();
      let lastTimestamp = -Infinity;
      let previousSpeed: number | null = null;
      const startedWatch = await location.watch((sample) => {
        if (run !== generation || failed || sample.timestamp < startedAt) {
          return;
        }
        const now = clock.now();
        const fix = readSpeedFix(sample, now, lastTimestamp);
        if (!fix) {
          return;
        }

        const preceding = now - lastTimestamp < SPEED_FIX_MAX_AGE_MS ? previousSpeed : null;
        const update = recordSpeed(totals, fix.speed, fix.accuracy, preceding);
        totals = update.totals;
        lastTimestamp = fix.timestamp;
        previousSpeed = fix.speed;

        cancelExpiry?.();
        cancelExpiry = clock.schedule(() => {
          if (run === generation && !failed) {
            previousSpeed = null;
            report(speedWaiting);
          }
        }, SPEED_FIX_MAX_AGE_MS - (now - fix.timestamp));
        report({ status: 'live', reading: update.reading });
      }, fail);

      if (run !== generation || failed) {
        startedWatch.remove();
      } else {
        subscription = startedWatch;
      }
    } catch {
      fail();
    }
  }

  /** Releases resources synchronously on blur, even if an earlier watch is still starting. */
  function observe(next: Observer | null): void {
    if (observer === next) {
      return;
    }
    const previous = observer;
    const run = ++generation;
    observer = next;
    permission = null;
    releaseWatch();
    previous?.(speedWaiting);
    if (next) {
      next(speedWaiting);
      pending = pending.then(() => start(next, run));
    }
  }

  /** Only the tile's permission action may open the system prompt or settings. */
  function requestAccess(): void {
    const report = observer;
    const access = permission;
    if (!report || !access) {
      return;
    }
    const run = generation;
    permission = null;
    pending = pending.then(async () => {
      if (run !== generation) {
        return;
      }
      try {
        if (!access.canAskAgain) {
          await location.openSettings();
          if (run === generation) {
            permission = access;
          }
          return;
        }
        const result = await location.requestPermission();
        if (run === generation) {
          if (result.granted) {
            report(speedWaiting);
          }
          await start(report, run);
        }
      } catch {
        if (run === generation) {
          permission = access;
        }
      }
    });
  }

  return { observe, requestAccess };
}

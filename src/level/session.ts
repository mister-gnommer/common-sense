import type { AppState } from 'react-native';

import { type AccelerationVector, type MotionPlatform, type Tilt, updateTilt } from './tilt.ts';

export type LevelState =
  | { status: 'waiting' }
  | { status: 'unavailable'; reason?: 'no-sensor' | 'unsupported-display' }
  | { status: 'live'; reading: Tilt };

type LevelSensor = {
  isAvailable: () => Promise<boolean>;
  subscribe: (receive: (sample: AccelerationVector) => void) => () => void;
};

type LevelSession = {
  platform: MotionPlatform;
  sensor: LevelSensor;
  schedule: (callback: () => void, delayMs: number) => () => void;
  report: (state: LevelState) => void;
};

const READING_TIMEOUT_MS = 2000;

/**
 * Keeps a focused route subscribed to motion only while the app is in the foreground.
 * @returns cleanup for the app state observer and any active sensor session
 */
export function startFocusedLevelSession(
  session: LevelSession,
  appState: Pick<typeof AppState, 'currentState' | 'addEventListener'>,
): () => void {
  let focused = true;
  let stop: (() => void) | undefined;

  /** Resuming starts a new session so stale readings and filter history are cleared. */
  function syncForeground(state: typeof appState.currentState): void {
    if (!focused) {
      return;
    }
    if (state === 'active') {
      stop ??= startLevelSession(session);
    } else if (stop) {
      stop();
      stop = undefined;
      session.report({ status: 'waiting' });
    }
  }

  const subscription = appState.addEventListener('change', syncForeground);
  syncForeground(appState.currentState);
  return () => {
    focused = false;
    subscription.remove();
    stop?.();
    stop = undefined;
    session.report({ status: 'waiting' });
  };
}

/**
 * Runs one foreground reading session. A stalled stream can recover until the session is stopped.
 * @returns cleanup for the timeout and the sensor listener
 */
export function startLevelSession({ platform, sensor, schedule, report }: LevelSession) {
  let stopped = false;
  let previous: AccelerationVector | null = null;
  let cancelTimeout: (() => void) | undefined;
  let unsubscribe: (() => void) | undefined;

  /** Expires a reading and clears the old filter history. */
  function showUnavailable(reason?: 'no-sensor') {
    cancelTimeout?.();
    cancelTimeout = undefined;
    previous = null;
    if (!stopped) {
      report({ status: 'unavailable', reason });
    }
  }

  /** Gives the stream a new deadline when a valid reading arrives. */
  function setDeadline() {
    cancelTimeout?.();
    cancelTimeout = schedule(showUnavailable, READING_TIMEOUT_MS);
  }

  /** Updates the filter and deadline only for a valid sample from this session. */
  function receive(sample: AccelerationVector) {
    if (stopped) {
      return;
    }
    const update = updateTilt(sample, platform, previous);
    if (update) {
      previous = update.vector;
      setDeadline();
      report({ status: 'live', reading: update.reading });
    }
  }

  /** Checks the hardware before starting a subscription. */
  async function observe() {
    try {
      const available = await sensor.isAvailable();
      if (stopped) {
        return;
      }
      if (available) {
        unsubscribe = sensor.subscribe(receive);
      } else {
        showUnavailable('no-sensor');
      }
    } catch {
      showUnavailable();
    }
  }

  report({ status: 'waiting' });
  setDeadline();
  void observe();

  return () => {
    stopped = true;
    cancelTimeout?.();
    unsubscribe?.();
    cancelTimeout = undefined;
    unsubscribe = undefined;
  };
}

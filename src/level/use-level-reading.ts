import { useFocusEffect } from 'expo-router';
import { Accelerometer } from 'expo-sensors';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { AppState, Dimensions, Platform } from 'react-native';

import { supportsAndroidLevelDisplay } from './presentation';
import { type LevelState, startFocusedLevelSession } from './session';
import type { AccelerationVector } from './tilt';

const SAMPLE_INTERVAL_MS = 50;

/** Supplies a stable state while Maestro exercises navigation and presentation. */
function selectFixture(name: string | undefined): LevelState | null {
  switch (name) {
    case 'live':
      return { status: 'live', reading: { roll: 6, pitch: -2, inclination: 6.3 } };
    case 'near-level':
      return { status: 'live', reading: { roll: 0.4, pitch: -1.2, inclination: 1.265 } };
    case 'waiting':
      return { status: 'waiting' };
    case 'unavailable':
      return { status: 'unavailable' };
    default:
      return null;
  }
}

const fixture = __DEV__ ? selectFixture(process.env.EXPO_PUBLIC_LEVEL_FIXTURE) : null;

const nativeSensor = {
  isAvailable: () => Accelerometer.isAvailableAsync(),
  /** Applies the Level sampling interval after the session finds available hardware. */
  subscribe(receive: (sample: AccelerationVector) => void) {
    Accelerometer.setUpdateInterval(SAMPLE_INTERVAL_MS);
    const subscription = Accelerometer.addListener(receive);
    return () => subscription.remove();
  },
};

/** Schedules a freshness deadline with a cleanup function for route blur. */
function schedule(callback: () => void, delayMs: number) {
  const timer = setTimeout(callback, delayMs);
  return () => clearTimeout(timer);
}

/** Watches the display itself so split-window dimensions do not determine the sensor axes. */
function subscribeToDisplayChanges(notify: () => void): () => void {
  const subscription = Dimensions.addEventListener('change', notify);
  return () => subscription.remove();
}

function isDisplaySupported(): boolean {
  return Platform.OS !== 'android' || supportsAndroidLevelDisplay(Dimensions.get('screen'));
}

/** Provides one reading stream for the focused dashboard tile or detail screen. */
export function useLevelReading(): LevelState {
  const [state, setState] = useState<LevelState>({ status: 'waiting' });
  const displaySupported = useSyncExternalStore(subscribeToDisplayChanges, isDisplaySupported, isDisplaySupported);

  useFocusEffect(
    useCallback(() => {
      if (fixture) {
        return;
      }

      if (!displaySupported) {
        setState({ status: 'waiting' });
        return;
      }

      const platform = Platform.OS;
      if (platform !== 'android' && platform !== 'ios') {
        setState({ status: 'unavailable' });
        return;
      }

      return startFocusedLevelSession({ platform, sensor: nativeSensor, schedule, report: setState }, AppState);
    }, [displaySupported]),
  );

  if (fixture) {
    return fixture;
  }
  return displaySupported ? state : { status: 'unavailable', reason: 'unsupported-display' };
}

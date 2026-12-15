import { useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import { createSpeedFixture } from './fixture';
import type { SpeedSample } from './reading';
import { createSpeedSession, observeFocusedSpeed, type SpeedLocation, type SpeedState, speedWaiting } from './session';

const deviceLocation: SpeedLocation = {
  supported: Platform.OS === 'android' || Platform.OS === 'ios',
  getPermission: Location.getForegroundPermissionsAsync,
  requestPermission: Location.requestForegroundPermissionsAsync,
  openSettings: () => Linking.openSettings(),
  async getUnavailableReason() {
    const status = await Location.getProviderStatusAsync();
    if (!status.locationServicesEnabled) {
      return 'location-disabled';
    }
    if (status.gpsAvailable === false && status.networkAvailable === false) {
      return 'no-location';
    }
    return null;
  },
  async watch(receive: (sample: SpeedSample) => void, fail: () => void): Promise<Location.LocationSubscription> {
    if (Platform.OS === 'android') {
      // This native entry point is unavailable on web and preserves Android's missing measurements.
      const { Location: AndroidLocation, LocationProfile } = await import('expo-location/next');
      const watcher = AndroidLocation.watchPosition({
        profile: LocationProfile.OTHER_NAVIGATION,
        onPosition: ({ timestamp, speed, horizontalAccuracy }) => receive({ timestamp, speed, accuracy: horizontalAccuracy }),
        onError: fail,
      });
      return { remove: () => watcher.dispose() };
    }
    return Location.watchPositionAsync({
      accuracy: Location.Accuracy.High,
      distanceInterval: 0,
    }, ({ timestamp, coords }) => receive({ timestamp, speed: coords.speed, accuracy: coords.accuracy }), fail);
  },
};

const speedClock = {
  now: Date.now,
  schedule(callback: () => void, delayMs: number): () => void {
    const timer = setTimeout(callback, delayMs);
    return () => clearTimeout(timer);
  },
};
const fixture = __DEV__ ? createSpeedFixture(process.env.EXPO_PUBLIC_SPEED_FIXTURE) : null;
const speedSession = createSpeedSession(fixture ?? deviceLocation, speedClock);

/** Keeps the process-owned Speed session attached only to a visible, active dashboard. */
export function useSpeedReading(paused: boolean): { state: SpeedState; requestAccess: () => void } {
  const [state, setState] = useState<SpeedState>(speedWaiting);
  useFocusEffect(useCallback(() => {
    if (!paused) {
      return observeFocusedSpeed(speedSession, AppState, setState, Platform.OS);
    }
  }, [paused]));
  return { state, requestAccess: speedSession.requestAccess };
}

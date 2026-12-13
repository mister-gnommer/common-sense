import { createMMKV } from 'react-native-mmkv';

import { createCalibrationStore } from './calibration';

const testRun = __DEV__ ? process.env.EXPO_PUBLIC_LEVEL_TEST_RUN : undefined;
const recordKey = testRun ? `calibration-test-${testRun}` : 'calibration';
let storage: ReturnType<typeof createMMKV> | undefined;

/** Lets the store handle native initialization and read failures through the same path. */
function levelStorage(): ReturnType<typeof createMMKV> {
  storage ??= createMMKV({ id: 'level' });
  return storage;
}

export const calibrationStore = createCalibrationStore({
  read: () => levelStorage().getString(recordKey),
  write: (record) => levelStorage().set(recordKey, record),
});

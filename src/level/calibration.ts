import { createStore, type StoreApi } from 'zustand/vanilla';

import type { Tilt } from './tilt.ts';

export const MEMORY_SLOTS = ['M1', 'M2', 'M3'] as const;
export type MemorySlot = (typeof MEMORY_SLOTS)[number];
type SavedReference = 'USR' | MemorySlot;
export type Reference = 'DEF' | SavedReference;
type Angles = Pick<Tilt, 'roll' | 'pitch'>;

export type Calibration = {
  active: Reference;
  offsets: Record<SavedReference, Angles | null>;
};

type Storage = {
  read: () => string | undefined;
  write: (value: string) => void;
};

type CalibrationState = {
  calibration: Calibration;
  zero: (reading: Angles) => boolean;
  save: (slot: MemorySlot) => boolean;
  select: (reference: 'DEF' | MemorySlot) => boolean;
};

const DEFAULT_ANGLES = { roll: 0, pitch: 0 };
const DEFAULT_CALIBRATION: Calibration = {
  active: 'DEF',
  offsets: { USR: null, M1: null, M2: null, M3: null },
};

function isAxisAngle(value: unknown): value is number {
  return typeof value === 'number' && Math.abs(value) <= 90;
}

/** Accepts only offset pairs the motion calculation could have produced. */
function parseAngles(value: unknown): Angles | null {
  if (typeof value !== 'object' || value === null || !('roll' in value) || !('pitch' in value)) {
    return null;
  }
  const { roll, pitch } = value;
  return isAxisAngle(roll) && isAxisAngle(pitch) ? { roll, pitch } : null;
}

/** Recovers valid slots independently so a bad pair cannot invalidate other saved offsets. */
function parseCalibration(value: string | undefined): Calibration {
  if (value === undefined) {
    return DEFAULT_CALIBRATION;
  }

  let record: unknown;
  try {
    record = JSON.parse(value);
  } catch {
    return DEFAULT_CALIBRATION;
  }
  if (typeof record !== 'object' || record === null || !('offsets' in record)) {
    return DEFAULT_CALIBRATION;
  }
  const { offsets } = record;
  if (typeof offsets !== 'object' || offsets === null) {
    return DEFAULT_CALIBRATION;
  }

  const parsed = { ...DEFAULT_CALIBRATION.offsets };
  const active = 'active' in record ? record.active : undefined;
  let restored: Reference = 'DEF';
  for (const reference of ['USR', ...MEMORY_SLOTS] as const) {
    if (reference in offsets) {
      parsed[reference] = parseAngles(Reflect.get(offsets, reference));
    }
    if (active === reference && parsed[reference]) {
      restored = reference;
    }
  }
  return { active: restored, offsets: parsed };
}

function activeAngles({ active, offsets }: Calibration): Angles {
  if (active === 'DEF') {
    return DEFAULT_ANGLES;
  }
  return offsets[active] ?? DEFAULT_ANGLES;
}

/** Loads before either screen renders and publishes a calibration only after its write succeeds. */
export function createCalibrationStore(storage: Storage): StoreApi<CalibrationState> {
  let initial = DEFAULT_CALIBRATION;
  let readable = false;
  try {
    initial = parseCalibration(storage.read());
    readable = true;
  } catch {
    // Keep an unreadable record intact until a fresh launch can read it.
  }

  return createStore<CalibrationState>((set, get) => {
    function commit(calibration: Calibration): boolean {
      if (!readable) {
        return false;
      }
      try {
        storage.write(JSON.stringify(calibration));
      } catch {
        return false;
      }
      set({ calibration });
      return true;
    }

    return {
      calibration: initial,
      zero(reading): boolean {
        const angles = parseAngles(reading);
        if (!angles) {
          return false;
        }
        return commit({ active: 'USR', offsets: { ...get().calibration.offsets, USR: angles } });
      },
      save(slot): boolean {
        const calibration = get().calibration;
        return commit({ ...calibration, offsets: { ...calibration.offsets, [slot]: activeAngles(calibration) } });
      },
      select(reference): boolean {
        const calibration = get().calibration;
        if (reference === calibration.active || (reference !== 'DEF' && !calibration.offsets[reference])) {
          return true;
        }
        return commit({ ...calibration, active: reference });
      },
    };
  });
}

/** Preserves the geometric horizontal inclination and uses the handoff's two-axis distance for custom zeros. */
export function relativeTilt(reading: Tilt, calibration: Calibration): Tilt {
  if (calibration.active === 'DEF') {
    return reading;
  }
  const offset = activeAngles(calibration);
  const roll = reading.roll - offset.roll;
  const pitch = reading.pitch - offset.pitch;
  return { roll, pitch, inclination: Math.hypot(roll, pitch) };
}

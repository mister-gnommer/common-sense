import { msg } from '@lingui/core/macro';

export const instrumentNames = {
  LVL: msg`Level`,
  SPD: msg`Speed`,
  ACC: msg`Acceleration`,
  LGT: msg`Light`,
  BAR: msg`Barometer`,
  GRV: msg`Gravity`,
  MAG: msg`Magnetic`,
  NFC: msg`NFC`,
  TMP: msg`Temperature`,
};

export type InstrumentCode = keyof typeof instrumentNames;

export const instrumentUnits: Record<InstrumentCode, string> = {
  LVL: '°',
  SPD: 'KM/H',
  ACC: 'G',
  LGT: 'LX',
  BAR: 'HPA',
  GRV: 'M/S²',
  MAG: 'μT',
  NFC: 'TAG',
  TMP: '°C',
};

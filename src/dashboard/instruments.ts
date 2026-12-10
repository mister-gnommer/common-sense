import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';

export type Instrument = {
  code: string;
  name: MessageDescriptor;
};

export const instrumentRows = [
  [{ code: 'LVL', name: msg`Level` }],
  [
    { code: 'SPD', name: msg`Speed` },
    { code: 'ACC', name: msg`Acceleration` },
  ],
  [
    { code: 'LGT', name: msg`Light` },
    { code: 'GRV', name: msg`Gravity` },
  ],
  [
    { code: 'BAR', name: msg`Barometer` },
    { code: 'TMP', name: msg`Temperature` },
  ],
  [
    { code: 'MAG', name: msg`Magnetic` },
    { code: 'NFC', name: msg`NFC` },
  ],
] satisfies ([Instrument] | [Instrument, Instrument])[];

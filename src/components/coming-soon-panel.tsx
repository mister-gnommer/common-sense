import { useLingui } from '@lingui/react/macro';
import { Text, useWindowDimensions, View } from 'react-native';

import { type InstrumentCode, instrumentNames } from '../dashboard/instruments';
import { BlankingPlate, Plate, Stencil } from './cockpit';

const instrumentUnits: Record<InstrumentCode, string> = {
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

const compactPanels = new Set<InstrumentCode>(['LGT', 'BAR', 'MAG', 'NFC']);

/** Groups the instrument name and status into one announcement for screen readers. */
export function ComingSoonPanel({ code }: { code: InstrumentCode }) {
  const { i18n, t } = useLingui();
  const instrumentName = i18n._(instrumentNames[code]);
  const compact = compactPanels.has(code);
  const { width, fontScale } = useWindowDimensions();
  const showCoverLabel = !compact || width / Math.max(1, fontScale) >= 365;
  const label = compact
    ? 'w-8 shrink-0 justify-center gap-1'
    : 'flex-row items-baseline justify-between gap-1 px-0.5';

  return (
    <Plate
      accessible
      accessibilityLabel={t`${instrumentName}, coming soon`}
      className={compact
        ? 'min-w-0 flex-1 flex-row gap-2.5 px-[18px] py-[11px]'
        : 'min-w-0 flex-1 gap-2 px-[18px] py-4'}
    >
      <View className={label}>
        <Stencil label={code} />
        <Text className="font-instrument text-[9px] tracking-[1px] text-stencil-dim">
          {instrumentUnits[code]}
        </Text>
      </View>
      <BlankingPlate compact={compact} label={showCoverLabel ? t`Not installed` : null} status={t`Soon`} />
    </Plate>
  );
}

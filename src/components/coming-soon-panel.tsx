import { useLingui } from '@lingui/react/macro';
import { Text, View } from 'react-native';

import { type InstrumentCode, instrumentNames } from '../dashboard/instruments';

/** Groups the instrument name and status into one announcement for screen readers. */
export function ComingSoonPanel({ code }: { code: InstrumentCode }) {
  const { i18n, t } = useLingui();
  const instrumentName = i18n._(instrumentNames[code]);

  return (
    <View
      accessible
      accessibilityLabel={t`${instrumentName}, coming soon`}
      className="flex-1 justify-between gap-4 rounded-xl border border-plate-edge bg-plate p-3"
    >
      <View className="gap-1">
        <Text className="font-instrument text-xl tracking-[2px] text-stencil">{code}</Text>
        {instrumentName !== code ? (
          <Text className="font-label text-sm text-stencil-dim">{instrumentName}</Text>
        ) : null}
      </View>
      <View className="rounded-md bg-glass px-3 py-2">
        <Text className="font-instrument text-xs uppercase tracking-[1px] text-caution">
          {t`Coming soon`}
        </Text>
      </View>
    </View>
  );
}

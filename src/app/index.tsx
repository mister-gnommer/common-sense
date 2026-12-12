import { useLingui } from '@lingui/react/macro';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InstrumentPanel } from '../components/instrument-panel';
import type { InstrumentCode } from '../dashboard/instruments';

const instrumentRows: readonly [readonly InstrumentCode[], readonly InstrumentCode[]][] = [
  [['SPD'], ['ACC']],
  [['LGT', 'BAR'], ['GRV']],
  [['MAG', 'NFC'], ['TMP']],
];

/** Keeps the Level plate above the handoff's three equal dashboard rows. */
export default function HomeScreen(): React.JSX.Element {
  const { t } = useLingui();

  return (
    <View className="flex-1 bg-dashboard" style={{ direction: 'ltr' }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View className="w-full max-w-[500px] flex-1 self-center gap-2.5 p-3">
            <View className="min-h-11 justify-center gap-1 px-1">
              <Text
                accessibilityRole="header"
                className="font-display text-[17px] uppercase tracking-[2.7px] text-stencil"
              >
                Common Sense
              </Text>
              <Text className="font-instrument text-[9px] tracking-[1.4px] text-panel-muted">
                {t`SENSOR PANEL · v0.1`}
              </Text>
            </View>
            <InstrumentPanel code="LVL" />
            <View className="flex-1 gap-2.5">
              {instrumentRows.map(([left, right]) => (
                <View key={left[0]} className="min-h-[146px] flex-1 flex-row gap-2.5">
                  {[left, right].map((column) => (
                    <View key={column[0]} className="min-w-0 flex-1 gap-2.5">
                      {column.map((code) => <InstrumentPanel key={code} code={code} />)}
                    </View>
                  ))}
                </View>
              ))}
            </View>
            <Text className="min-h-5 text-center font-instrument text-[9px] leading-5 tracking-[1.8px] text-panel-muted">
              {t`OFFLINE · AD-FREE · OPEN SOURCE`}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

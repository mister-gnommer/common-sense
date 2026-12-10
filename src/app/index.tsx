import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ComingSoonPanel } from '../components/coming-soon-panel';
import { instrumentRows } from '../dashboard/instruments';

export default function HomeScreen() {
  return (
    <View className="flex-1 bg-dashboard">
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView>
          <View className="w-full max-w-[500px] self-center gap-3 px-4 pt-3 pb-5">
            <View className="mb-1 border-b border-plate-edge pb-4">
              <Text
                accessibilityRole="header"
                className="font-display text-[27px] uppercase tracking-[2px] text-stencil"
              >
                Common Sense
              </Text>
            </View>
            {instrumentRows.map((row) => {
              const rowClassName = row.length === 1 ? 'min-h-36 flex-row' : 'min-h-28 flex-row gap-3';

              return (
                <View key={row[0].code} className={rowClassName}>
                  {row.map((instrument) => (
                    <ComingSoonPanel key={instrument.code} {...instrument} />
                  ))}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InstrumentPanel } from '../components/instrument-panel';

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
            <View className="min-h-36">
              <InstrumentPanel code="LVL" />
            </View>
            <View className="flex-row gap-3">
              <InstrumentPanel code="SPD" />
              <InstrumentPanel code="ACC" />
            </View>
            <View className="flex-row gap-3">
              <View className="min-w-0 flex-1 gap-3">
                <InstrumentPanel code="LGT" />
                <InstrumentPanel code="BAR" />
              </View>
              <InstrumentPanel code="GRV" />
            </View>
            <View className="flex-row gap-3">
              <View className="min-w-0 flex-1 gap-3">
                <InstrumentPanel code="MAG" />
                <InstrumentPanel code="NFC" />
              </View>
              <InstrumentPanel code="TMP" />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

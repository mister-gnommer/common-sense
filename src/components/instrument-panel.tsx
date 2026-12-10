import type { ComponentType } from 'react';
import { View } from 'react-native';

import type { InstrumentCode } from '../dashboard/instruments';
import { ComingSoonPanel } from './coming-soon-panel';

const livePanels: Partial<Record<InstrumentCode, ComponentType>> = {};

/** Keeps the dashboard slot stable as individual instruments ship. */
export function InstrumentPanel({ code }: { code: InstrumentCode }) {
  const LivePanel = livePanels[code];

  return (
    <View className="min-h-28 min-w-0 flex-1">
      {LivePanel ? <LivePanel /> : <ComingSoonPanel code={code} />}
    </View>
  );
}

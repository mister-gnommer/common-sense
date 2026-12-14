import type { ComponentType } from 'react';

import type { InstrumentCode } from '../dashboard/instruments';
import { ComingSoonPanel } from './coming-soon-panel';
import { LevelPanel } from './level-display';
import { SpeedPanel } from './speed-panel';

// Register implemented dashboard panels here as they ship.
const livePanels: Partial<Record<InstrumentCode, ComponentType>> = { LVL: LevelPanel, SPD: SpeedPanel };

/** Keeps the dashboard slot stable as individual instruments ship. */
export function InstrumentPanel({ code }: { code: InstrumentCode }) {
  const LivePanel = livePanels[code];

  return LivePanel ? <LivePanel /> : <ComingSoonPanel code={code} />;
}

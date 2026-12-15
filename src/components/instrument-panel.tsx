import type { ComponentType } from 'react';

import type { InstrumentCode } from '../dashboard/instruments';
import { ComingSoonPanel } from './coming-soon-panel';
import { SpeedPanel } from './speed-panel';

const livePanels: Partial<Record<InstrumentCode, ComponentType<{ paused: boolean }>>> = { SPD: SpeedPanel };

/** Keeps the dashboard slot stable as individual instruments ship. */
export function InstrumentPanel({ code, paused }: { code: InstrumentCode; paused: boolean }): React.JSX.Element {
  const LivePanel = livePanels[code];

  return LivePanel ? <LivePanel paused={paused} /> : <ComingSoonPanel code={code} />;
}

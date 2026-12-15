import type { InstrumentCode } from '../dashboard/instruments';
import type { LevelState } from '../level/session';
import { ComingSoonPanel } from './coming-soon-panel';
import { LevelPanel } from './level-display';
import { SpeedPanel } from './speed-panel';

type InstrumentPanelProps =
  | { code: 'LVL'; level: LevelState; sweepPaused: boolean }
  | { code: Exclude<InstrumentCode, 'LVL'>; paused: boolean };

/** Keeps the dashboard slot stable as individual instruments ship. */
export function InstrumentPanel(props: InstrumentPanelProps): React.JSX.Element {
  switch (props.code) {
    case 'LVL':
      return <LevelPanel level={props.level} sweepPaused={props.sweepPaused} />;
    case 'SPD':
      return <SpeedPanel paused={props.paused} />;
    default:
      return <ComingSoonPanel code={props.code} />;
  }
}

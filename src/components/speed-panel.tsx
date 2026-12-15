import { useLingui } from '@lingui/react/macro';
import { useId } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { instrumentUnits } from '../dashboard/instruments';
import { speedTapeCenter, speedTapeTicks } from '../speed/presentation';
import { formatSpeedNumber, type SpeedReading } from '../speed/reading';
import type { SpeedState } from '../speed/session';
import { useSpeedReading } from '../speed/use-speed-reading';
import { Glass, InopPlacard, Plate, Stencil } from './cockpit-parts';

const readingColor = '#5df08a';
const referenceColor = '#4fd1e8';
const stencilColor = '#ece9df';

/** Ports the handoff tape with a fixed pointer and a clipped moving scale. */
function SpeedTape({ reading }: { reading: SpeedReading }): React.JSX.Element {
  const clipPathId = useId().replace(/:/g, '');
  const speed = formatSpeedNumber(reading.speed);
  const readouts = [
    { label: 'MAX', value: formatSpeedNumber(reading.maximum), y: 20, color: stencilColor },
    { label: 'AVG', value: formatSpeedNumber(reading.average), y: 56, color: stencilColor },
    { label: 'FIX', value: reading.accuracy === null ? '—' : `±${formatSpeedNumber(reading.accuracy)} m`, y: 92, color: referenceColor },
  ];
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 150 120"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <ClipPath id={clipPathId}>
          <Rect x={8} y={4} width={54} height={112} rx={3} />
        </ClipPath>
      </Defs>
      <Rect x={8} y={4} width={54} height={112} rx={3} fill="#151a1c" />
      <G clipPath={`url(#${clipPathId})`}>
        {speedTapeTicks(reading.speed).map(({ value, y, major }) => (
          <G key={value}>
            <Line x1={major ? 50 : 56} y1={y} x2={62} y2={y} stroke={stencilColor} strokeWidth={1.2} />
            {major && (
              <SvgText x={46} y={y + 3.5} fill={stencilColor} fontFamily="B612Mono-Regular" fontSize={10} textAnchor="end">
                {formatSpeedNumber(value)}
              </SvgText>
            )}
          </G>
        ))}
      </G>
      {reading.trend && (
        <G transform={reading.trend === 'down' ? `rotate(180 64 ${speedTapeCenter})` : undefined}>
          <Path d="M64 60V42" stroke="#e05ad8" strokeWidth={2} />
          <Path d="M60 45L64 38L68 45Z" fill="#e05ad8" />
        </G>
      )}
      <Path d="M4 48H52L60 60L52 72H4Z" fill="#000" stroke={readingColor} strokeWidth={1.4} />
      <SvgText x={50} y={66.5} textAnchor="end" fontFamily="B612Mono-Bold" fontSize={Math.min(18, 72 / speed.length)} fill={readingColor}>
        {speed}
      </SvgText>
      {readouts.map(({ label, value, y, color }) => (
        <G key={label}>
          <SvgText x={80} y={y} fontFamily="B612Mono-Regular" fontSize={8} letterSpacing={1} fill="#b4b9bd">
            {label}
          </SvgText>
          <SvgText x={80} y={y + 15} fontFamily="B612Mono-Regular" fontSize={Math.min(13, 110 / value.length)} fill={color}>
            {value}
          </SvgText>
        </G>
      ))}
    </Svg>
  );
}

/** Localizes the displayed status and the complete accessible reading. */
function useSpeedLabels(state: SpeedState): { statusLabel: string; accessibilityLabel: string } {
  const { t } = useLingui();
  const name = t`Speed`;
  let status: string;
  switch (state.status) {
    case 'permission':
      status = t`No permission`;
      break;
    case 'waiting':
      status = t`Waiting for a speed fix`;
      break;
    case 'live':
      status = t`Live`;
      break;
    case 'unavailable':
      if (state.reason === 'location-disabled') {
        status = t`Location is off`;
      } else {
        status = state.reason === 'no-location' ? t`No sensor` : t`Speed unavailable`;
      }
  }

  if (state.status !== 'live') {
    return { statusLabel: status, accessibilityLabel: t`${name}, ${status}` };
  }

  const { speed, maximum, average, accuracy, trend } = state.reading;
  const currentText = formatSpeedNumber(speed);
  const maximumText = formatSpeedNumber(maximum);
  const averageText = formatSpeedNumber(average);
  let accessibilityLabel = t`${name}, ${status}. Current speed: ${currentText} kilometres per hour. Maximum: ${maximumText} kilometres per hour. Average: ${averageText} kilometres per hour.`;
  if (accuracy !== null) {
    const accuracyText = formatSpeedNumber(accuracy);
    accessibilityLabel += ` ${t`Fix accuracy: plus or minus ${accuracyText} metres.`}`;
  }
  if (trend === 'up') {
    accessibilityLabel += ` ${t`Speed increasing.`}`;
  } else if (trend === 'down') {
    accessibilityLabel += ` ${t`Speed decreasing.`}`;
  }
  return { statusLabel: status, accessibilityLabel };
}

/** Keeps the permission action separate from the read-only gauge in the accessibility tree. */
export function SpeedPanel({ paused }: { paused: boolean }): React.JSX.Element {
  const { state, requestAccess } = useSpeedReading(paused);
  const { t } = useLingui();
  const { statusLabel, accessibilityLabel: label } = useSpeedLabels(state);
  const needsPermission = state.status === 'permission';
  let action = t`Enable location`;
  if (needsPermission) {
    if (state.action === 'retry') {
      action = t`Retry location permission`;
    } else if (state.action === 'settings') {
      action = t`Open app settings`;
    }
  }

  return (
    <Plate
      className="min-w-0 flex-1 gap-2 px-[18px] py-4"
      testID="speed-panel"
      accessible={!needsPermission}
      accessibilityLabel={needsPermission ? undefined : label}
    >
      <View className="flex-row items-baseline justify-between gap-1 px-0.5">
        <Stencil label="SPD" />
        <Text className="font-instrument text-[9px] tracking-[1px] text-stencil-dim">{instrumentUnits.SPD}</Text>
      </View>
      <Glass className="min-h-0 flex-1 items-center justify-center">
        {state.status === 'live' && <SpeedTape reading={state.reading} />}
        {state.status === 'waiting' && (
          <Text
            accessibilityLiveRegion="polite"
            className="mx-2 rounded-sm border border-level-reference px-2 py-1.5 text-center font-instrument text-[10px] uppercase tracking-[1px] text-level-reference"
          >
            {statusLabel}
          </Text>
        )}
        {state.status === 'unavailable' && <InopPlacard label={statusLabel} />}
        {needsPermission && (
          <View className="min-h-0 flex-1 items-center justify-center gap-1 self-stretch px-1">
            {state.action !== 'enable' && <InopPlacard label={statusLabel} />}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t`${label}. ${action}`}
              className="min-h-[44px] items-center justify-center self-stretch px-1 active:opacity-80"
              onPress={requestAccess}
              testID="speed-permission"
            >
              <Text className="text-center font-instrument text-[10px] uppercase tracking-[0.7px] text-level-reference">{action}</Text>
            </Pressable>
          </View>
        )}
      </Glass>
    </Plate>
  );
}

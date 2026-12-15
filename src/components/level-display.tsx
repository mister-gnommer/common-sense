import { useLingui } from '@lingui/react/macro';
import { useRouter } from 'expo-router';
import { useId } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { useStore } from 'zustand';

import { instrumentNames } from '../dashboard/instruments';
import { type Reference, relativeTilt } from '../level/calibration';
import { calibrationStore } from '../level/calibration-store';
import { formatAngle } from '../level/presentation';
import type { LevelState } from '../level/session';
import type { Tilt } from '../level/tilt';
import { useLevelReading } from '../level/use-level-reading';
import { Glass, MetalSurface, Plate, Stencil } from './cockpit-parts';
import { LevelScope, LevelVial } from './level-gauges';
import { LevelReferencePlate } from './level-reference-plate';

const controlColors = ['#3c4146', '#24282b'];

/** Applies the shared reference to a reading for display. */
function useCalibratedLevel(state: LevelState): { state: LevelState; reference: Reference } {
  const calibration = useStore(calibrationStore, (store) => store.calibration);
  return {
    state: state.status === 'live' ? { ...state, reading: relativeTilt(state.reading, calibration) } : state,
    reference: calibration.active,
  };
}

/** Keeps the reference stencil consistent across the two Level surfaces. */
function ReferenceIndicator({ reference, testID }: { reference: Reference; testID?: string }): React.JSX.Element {
  const { t } = useLingui();
  return (
    <Text
      accessible
      accessibilityLabel={t`Active reference ${reference}`}
      className="font-instrument text-[9px] tracking-[1.1px] text-level-reference"
      testID={testID}
    >
      {'REF '}<Text className="text-[6px]">{'◆'}</Text>{` ${reference}`}
    </Text>
  );
}

/** Keeps the display stencil and spoken measurement together. */
function useReadouts({ roll, pitch, inclination }: Tilt) {
  const { i18n, t } = useLingui();
  const rollValue = formatAngle(roll, i18n.locale);
  const pitchValue = formatAngle(pitch, i18n.locale);
  const tiltValue = formatAngle(inclination, i18n.locale, false);

  return [
    { code: 'ROLL', value: rollValue, spoken: t`Roll: ${rollValue} degrees` },
    { code: 'PTCH', value: pitchValue, spoken: t`Pitch: ${pitchValue} degrees` },
    { code: 'TILT', value: tiltValue, spoken: t`Inclination: ${tiltValue} degrees` },
  ];
}

/** Gives both Level surfaces the same status copy. */
function useMotionStatus(state: LevelState): string {
  const { t } = useLingui();
  switch (state.status) {
    case 'waiting':
      return t`Waiting for motion data`;
    case 'unavailable':
      if (state.reason === 'unsupported-display') {
        return t`Use a smaller portrait display`;
      }
      return state.reason === 'no-sensor' ? t`No sensor` : t`Motion data unavailable`;
    case 'live':
      return t`Live`;
  }
}

/** Keeps status changes separate from the rapidly updating numeric values. */
function LevelStatus({
  status,
  label,
  testID,
}: {
  status: 'waiting' | 'unavailable';
  label: string;
  testID: string;
}) {
  const stripe = useId().replace(/:/g, '');

  return (
    <View className="min-h-[125px] flex-1 items-center justify-center p-3">
      {status === 'unavailable' ? (
        <>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
          >
            <Svg width="100%" height="100%">
              <Defs>
                <Pattern id={stripe} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <Rect width={6} height={12} fill="#15191b" />
                </Pattern>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${stripe})`} />
            </Svg>
          </View>
          <View className="-rotate-[4deg] items-center gap-1 rounded-[2px] bg-level-placard px-3.5 py-1.5">
            <Text
              accessibilityElementsHidden
              importantForAccessibility="no"
              className="font-display text-base tracking-[3.2px] text-level-placard-ink"
            >
              INOP
            </Text>
            <Text accessibilityLiveRegion="polite" testID={testID} className="text-center font-instrument text-[9px] uppercase tracking-[1px] text-level-placard-ink">
              {label}
            </Text>
          </View>
        </>
      ) : (
        <Text accessibilityLiveRegion="polite" testID={testID} className="rounded-sm border border-level-reference px-3 py-1.5 text-center font-instrument text-[10px] uppercase tracking-[1px] text-level-reference">
          {label}
        </Text>
      )}
    </View>
  );
}

/** Arranges the dashboard readouts and the three gauges in one instrument plate. */
function DashboardReadings({ reading, roll, pitch, reference, sweepPaused }: {
  reading: Tilt;
  roll: string;
  pitch: string;
  reference: Reference;
  sweepPaused: boolean;
}): React.JSX.Element {
  return (
    <Glass className="flex-row gap-3 p-2.5">
      <View className="min-w-0 flex-1 justify-between gap-2">
        <View className="gap-1">
          {[{ code: 'ROLL', value: roll }, { code: 'PTCH', value: pitch }].map((readout) => (
            <View key={readout.code} className="flex-row flex-wrap items-baseline gap-x-2">
              <Text className="font-instrument text-[9px] tracking-[1.1px] text-stencil-dim">
                {readout.code}
              </Text>
              <Text className="font-reading text-[20px] text-level-reading">{readout.value}°</Text>
            </View>
          ))}
        </View>
        <ReferenceIndicator reference={reference} />
        <LevelVial degrees={reading.roll} />
      </View>
      <LevelVial degrees={reading.pitch} vertical />
      <View className="w-[41%] max-w-[125px] self-center">
        <LevelScope reading={reading} paused={sweepPaused} />
      </View>
    </Glass>
  );
}

/** Makes the whole dashboard tile a button with the current reading or status. */
export function LevelPanel({ level, sweepPaused }: { level: LevelState; sweepPaused: boolean }): React.JSX.Element {
  const { state, reference } = useCalibratedLevel(level);
  const router = useRouter();
  const { i18n, t } = useLingui();
  const name = i18n._(instrumentNames.LVL);
  const status = useMotionStatus(state);
  const roll = state.status === 'live' ? formatAngle(state.reading.roll, i18n.locale) : '';
  const pitch = state.status === 'live' ? formatAngle(state.reading.pitch, i18n.locale) : '';
  const label =
    state.status === 'live'
      ? t`${name}, ${status}. Roll: ${roll} degrees. Pitch: ${pitch} degrees. Active reference ${reference}.`
      : t`${name}, ${status}`;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      className="active:opacity-80"
      onPress={() => router.navigate('/level')}
      testID="level-panel"
    >
      <Plate className="min-h-[196px] justify-between gap-2 px-[18px] py-4">
        <View className="flex-row flex-wrap items-baseline justify-between gap-x-2 px-0.5">
          <Stencil label="LVL" />
          <Text testID="level-details-hint" className="font-instrument text-[9px] tracking-[1.1px] text-stencil-dim">
            {t`TAP ▸ ZERO · MEM`}
          </Text>
        </View>
        {state.status === 'live' ? (
          <DashboardReadings reading={state.reading} roll={roll} pitch={pitch} reference={reference} sweepPaused={sweepPaused} />
        ) : (
          <Glass className="flex-1">
            <LevelStatus status={state.status} label={status} testID="level-dashboard-motion-status" />
          </Glass>
        )}
      </Plate>
    </Pressable>
  );
}

/** Frames the detail scope with vial lengths that match the scope diameter. */
function DetailGauges({ reading }: { reading: Tilt }) {
  return (
    <View className="w-full max-w-[310px] self-center gap-2.5">
      <View className="flex-row gap-3">
        <View className="min-w-0 flex-1">
          <LevelScope reading={reading} large />
        </View>
        <LevelVial degrees={reading.pitch} vertical large />
      </View>
      <View className="mr-[30px]">
        <LevelVial degrees={reading.roll} large />
      </View>
    </View>
  );
}

/** Gives the detail strip individually focusable, localized readouts. */
function DetailReadings({ reading }: { reading: Tilt }) {
  const readouts = useReadouts(reading);

  return (
    <Plate className="px-[18px] py-3">
      <Glass className="flex-row py-2.5">
        {readouts.map((readout) => (
          <View
            key={readout.code}
            className="min-w-0 flex-1 items-center gap-1.5 px-1"
            style={readout.code === 'PTCH' ? styles.readoutDivider : undefined}
          >
            <Text
              accessibilityElementsHidden
              importantForAccessibility="no"
              className="font-instrument text-[9px] leading-[11px] tracking-[1.1px] text-stencil-dim"
            >
              {readout.code}
            </Text>
            <Text
              accessible
              accessibilityLabel={readout.spoken}
              className={readout.code === 'TILT'
                ? 'text-center font-reading text-xl leading-[23px] text-stencil'
                : 'text-center font-reading text-xl leading-[23px] text-level-reading'}
              testID={`level-detail-${readout.code.toLowerCase()}`}
            >
              {readout.value}°
            </Text>
          </View>
        ))}
      </Glass>
    </Plate>
  );
}

/** Presents live tilt details and provides a return path for both navigation and direct entry. */
export function LevelDetail(): React.JSX.Element {
  const { state: level, currentReading } = useLevelReading();
  const { state, reference } = useCalibratedLevel(level);
  const router = useRouter();
  const { i18n, t } = useLingui();
  const status = useMotionStatus(state);

  return (
    <View className="flex-1 bg-dashboard" style={{ direction: 'ltr' }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.detailContent}>
          <View className="w-full max-w-[500px] grow self-center gap-2.5 p-3">
            <View className="min-h-11 flex-row items-center justify-between gap-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t`Back to dashboard`}
                className="flex-row gap-1 active:opacity-80"
                style={styles.control}
                onPress={() => router.dismissTo('/')}
                testID="level-back"
              >
                <MetalSurface colors={controlColors} radius={8} x2="0%" />
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Svg width={16} height={16} viewBox="0 0 24 24">
                    <Path d="M15 5l-7 7 7 7" fill="none" stroke="#ece9df" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>
                <Stencil label="HOM" />
              </Pressable>
              <Text
                accessibilityLabel={i18n._(instrumentNames.LVL)}
                accessibilityRole="header"
                className="min-w-0 flex-1 text-center font-display text-[15px] tracking-[3px] text-stencil"
                testID="level-detail-heading"
              >
                LVL
              </Text>
              <View style={styles.control}>
                <MetalSurface colors={controlColors} radius={8} x2="0%" />
                <Text
                  accessibilityLabel={t`Degrees`}
                  testID="level-degree-indicator"
                  className="text-center font-display text-[11px] tracking-[2.2px] text-level-reference"
                >
                  ° DEG
                </Text>
              </View>
            </View>

            <Plate className="gap-2 px-[18px] py-4">
              <View className="flex-row flex-wrap items-baseline justify-between gap-2 px-0.5">
                <Stencil label="SCOPE" />
                <ReferenceIndicator reference={reference} testID="level-detail-reference" />
              </View>
              <Glass className="p-2.5">
                {state.status === 'live' ? (
                  <DetailGauges reading={state.reading} />
                ) : (
                  <View className="aspect-square w-full max-w-[310px] self-center">
                    <LevelStatus status={state.status} label={status} testID="level-detail-motion-status" />
                  </View>
                )}
              </Glass>
            </Plate>
            {state.status === 'live' ? <DetailReadings reading={state.reading} /> : null}
            <LevelReferencePlate live={state.status === 'live'} currentReading={currentReading} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  detailContent: { flexGrow: 1 },
  control: {
    width: 72,
    minHeight: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#30353a',
    boxShadow: '0px 2px 4px rgba(0,0,0,0.7)',
  },
  readoutDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#22272a',
  },
});

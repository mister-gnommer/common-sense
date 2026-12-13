import { useLingui } from '@lingui/react/macro';
import { useState } from 'react';
import { Pressable, type PressableProps, StyleSheet, Text, View } from 'react-native';
import { useStore } from 'zustand';

import { MEMORY_SLOTS } from '../level/calibration';
import { calibrationStore } from '../level/calibration-store';
import { formatAngle } from '../level/presentation';
import type { Tilt } from '../level/tilt';
import { MetalSurface, Plate, Stencil } from './cockpit-parts';

const keyColors = ['#22272a', '#141719'];
const hintClass = 'font-instrument text-[9px] tracking-[1.1px] text-stencil-dim';

type KeyProps = Pick<PressableProps, 'accessibilityActions' | 'accessibilityLabel' | 'disabled' |
  'onAccessibilityAction' | 'onLongPress' | 'onPress' | 'testID'> & {
    legend: string;
    lamp: string;
    selected: boolean;
    wide?: boolean;
  };

/** Pairs the cockpit lamp with the selected and disabled states of the key. */
function KorryKey({ legend, lamp, selected, wide, ...props }: KeyProps): React.JSX.Element {
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: props.disabled ?? false }}
      className="min-w-0 active:opacity-80"
      style={[styles.key, wide && styles.wideKey]}
    >
      <MetalSurface colors={keyColors} radius={6} x2="0%" />
      <View className="min-h-[38px] grow items-center justify-center px-1">
        <Text
          className="text-center font-display text-[13px] tracking-[2.6px] text-stencil"
          style={props.disabled && styles.disabledLegend}
        >
          {legend}
        </Text>
      </View>
      <View style={[styles.lamp, selected && styles.selectedLamp]}>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          className="text-center font-reading text-[9px] tracking-[0.9px]"
          style={selected ? styles.selectedLampText : styles.lampText}
        >
          {lamp}
        </Text>
      </View>
    </Pressable>
  );
}

/** Shares the calibration actions between touch gestures and screen-reader actions. */
export function LevelReferencePlate({ live, currentReading }: {
  live: boolean;
  currentReading: () => Tilt | null;
}): React.JSX.Element {
  const { i18n, t } = useLingui();
  const { calibration: { active, offsets }, zero, save, select } = useStore(calibrationStore);
  const [failed, setFailed] = useState(false);

  return (
    <Plate className="grow gap-2.5 px-[18px] py-4">
      <View className="flex-row flex-wrap items-baseline justify-between gap-x-2 px-0.5">
        <Stencil label="REF" />
        <Text className={hintClass}>{t`TAP M · RECALL`}</Text>
      </View>
      <View className="flex-row gap-2.5">
        <KorryKey
          legend="ZERO"
          lamp="SET"
          accessibilityLabel={t`Set current tilt as zero`}
          selected={active === 'USR'}
          disabled={!live}
          wide
          onPress={() => {
            const reading = currentReading();
            if (reading) {
              setFailed(!zero(reading));
            }
          }}
          testID="level-zero"
        />
        <KorryKey
          legend="CLR"
          lamp="DEF"
          accessibilityLabel={t`Use the default zero`}
          selected={active === 'DEF'}
          onPress={() => setFailed(!select('DEF'))}
          testID="level-clear"
        />
      </View>
      <View className="flex-row gap-2.5">
        {MEMORY_SLOTS.map((slot) => {
          const value = offsets[slot];
          const roll = value ? formatAngle(value.roll, i18n.locale) : '';
          const pitch = value ? formatAngle(value.pitch, i18n.locale) : '';
          const saveReference = { name: 'saveReference', label: t`Save active reference` };
          const recallReference = { name: 'activate', label: t`Recall saved reference` };
          const label = value ? t`Memory ${slot}. Roll: ${roll} degrees. Pitch: ${pitch} degrees.` : t`Memory ${slot} is empty`;
          return (
            <KorryKey
              key={slot}
              legend={slot}
              lamp={value ? `${roll}/${pitch}` : '—'}
              accessibilityLabel={label}
              accessibilityActions={value ? [recallReference, saveReference] : [saveReference]}
              selected={active === slot}
              onPress={() => setFailed(!select(slot))}
              onLongPress={() => setFailed(!save(slot))}
              onAccessibilityAction={({ nativeEvent }) => {
                if (nativeEvent.actionName === 'saveReference') {
                  setFailed(!save(slot));
                } else if (nativeEvent.actionName === 'activate' && value) {
                  setFailed(!select(slot));
                }
              }}
              testID={`level-memory-${slot.toLowerCase()}`}
            />
          );
        })}
      </View>
      {failed ? (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" className={`${hintClass} text-caution`}>
          {t`Could not update the calibration.`}
        </Text>
      ) : null}
      <Text className={`${hintClass} mt-auto leading-[14px]`}>
        {t`ZERO stores current attitude as reference. Hold M to save it to a slot.`}
      </Text>
    </Plate>
  );
}

const styles = StyleSheet.create({
  key: {
    flex: 1,
    minHeight: 58,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#080a0b',
    backgroundColor: '#141719',
    boxShadow: '0px 2px 4px rgba(0,0,0,0.7)',
  },
  wideKey: { flex: 2 },
  disabledLegend: { opacity: 0.55 },
  lamp: {
    minHeight: 18,
    paddingHorizontal: 2,
    justifyContent: 'center',
    backgroundColor: '#0f1213',
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  selectedLamp: { backgroundColor: 'rgba(79,209,232,0.16)' },
  lampText: { color: '#8a9196' },
  selectedLampText: { color: '#4fd1e8', textShadowColor: '#4fd1e8', textShadowRadius: 6 },
});

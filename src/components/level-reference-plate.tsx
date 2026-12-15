import { useLingui } from '@lingui/react/macro';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useStore } from 'zustand';

import { MEMORY_SLOTS } from '../level/calibration';
import { calibrationStore } from '../level/calibration-store';
import { formatAngle } from '../level/presentation';
import type { Tilt } from '../level/tilt';
import { Plate, Stencil } from './cockpit-parts';
import { KorryKey } from './korry-key';

const hintClass = 'font-instrument text-[9px] tracking-[1.1px] text-stencil-dim';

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

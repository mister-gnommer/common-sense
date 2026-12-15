import { Pressable, type PressableProps, StyleSheet, Text, View } from 'react-native';

import { MetalSurface } from './cockpit-parts';

const keyColors = ['#22272a', '#141719'];

type KeyProps = Pick<PressableProps, 'accessibilityActions' | 'accessibilityLabel' | 'disabled' |
  'onAccessibilityAction' | 'onLongPress' | 'onPress' | 'testID'> & {
    legend: string;
    lamp: string;
    selected?: boolean;
    wide?: boolean;
  };

/** Pairs the cockpit lamp with the selected and disabled states of the key. */
export function KorryKey({ legend, lamp, selected, wide, ...props }: KeyProps): React.JSX.Element {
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

import { useLingui } from '@lingui/react/macro';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export const artworkWidth = 390;
export const artworkHeight = 844;

/** Places the original cables and warning placard along the bottom of the viewport. */
export const Peek = memo(function Peek({ width, height }: { width: number; height: number }): React.JSX.Element {
  const { t } = useLingui();
  const scale = Math.min(width / artworkWidth, height / artworkHeight);

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.backdrop}>
      <View style={[styles.artwork, {
        left: (width - artworkWidth * scale) / 2,
        top: height - artworkHeight * scale,
        transform: [{ scale }],
      }]}>
        <Svg width={artworkWidth} height={artworkHeight}>
          <Defs>
            <LinearGradient id="peek-background" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset={0} stopColor="#050606" />
              <Stop offset={0.7} stopColor="#0b0d0e" />
              <Stop offset={1} stopColor="#121517" />
            </LinearGradient>
          </Defs>
          <Rect width={artworkWidth} height={artworkHeight} fill="url(#peek-background)" />
          <G transform="translate(0 634)">
            <Path d="M-10 52C90 28 170 96 400 62" fill="none" stroke="#4f5458" strokeWidth={12} strokeLinecap="round" />
            <Path d="M-10 49C90 25 170 93 400 59" fill="none" stroke="#7a8085" strokeWidth={2} strokeOpacity={0.5} />
            <G fill="#16191b">
              <Rect x={58} y={30} width={5} height={16} rx={1} />
              <Rect x={138} y={44} width={5} height={16} rx={1} transform="rotate(20 140 52)" />
              <Rect x={232} y={60} width={5} height={16} rx={1} transform="rotate(10 234 68)" />
              <Rect x={320} y={56} width={5} height={16} rx={1} />
            </G>
            <Path d="M-10 104C120 132 250 80 400 116" fill="none" stroke="#6b5838" strokeWidth={8} strokeLinecap="round" />
            <Path d="M-10 146C100 136 290 160 400 140" fill="none" stroke="#8f2a24" strokeWidth={4} strokeLinecap="round" />
            <G fill="#33383c">
              {Array.from({ length: 14 }, (_, index) => 12 + index * 28).map((x) => (
                <Circle key={x} cx={x} cy={192} r={3} />
              ))}
            </G>
          </G>
        </Svg>
        <View style={styles.placard}>
          <Text className="font-instrument text-[9px] tracking-[1.8px] text-stencil-dim">{t`ACCESS PANEL 12A`}</Text>
          <Text className="font-display text-[13px] tracking-[2.9px]" style={styles.warning}>{t`DO NOT OPEN`}</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: '#0b0d0e' },
  artwork: { position: 'absolute', width: artworkWidth, height: artworkHeight, transformOrigin: 'top left' },
  warning: { color: '#ff5a4f' },
  placard: {
    position: 'absolute', top: 762, alignSelf: 'center', alignItems: 'center', gap: 4, paddingHorizontal: 18,
    paddingVertical: 6, borderRadius: 3, borderWidth: 1, borderColor: '#3a4044', backgroundColor: '#1f2326',
    transform: [{ rotate: '-1.5deg' }], boxShadow: '0px 2px 4px rgba(0,0,0,0.8)',
  },
});

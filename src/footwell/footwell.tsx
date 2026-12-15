import { useLingui } from '@lingui/react/macro';
import { memo, type Ref, useCallback, useEffect } from 'react';
import { StyleSheet, Text, View, type ViewInstance } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle, useDerivedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Plate, Stencil } from '../components/cockpit-parts';
import { KorryKey } from '../components/korry-key';
import { Leg } from './leg';
import { pedalPress } from './motion';
import { artworkHeight, artworkWidth } from './peek';

/** Draws the floor, cable runs, pedal arms and fixed pivots behind the moving parts. */
function FootwellBackground(): React.JSX.Element {
  return (
    <Svg width={artworkWidth} height={artworkHeight}>
      <Defs>
        <RadialGradient id="footwell-background" cx="50%" cy="40%" rx="75%" ry="75%">
          <Stop offset={0} stopColor="#1a1e20" />
          <Stop offset={1} stopColor="#08090a" />
        </RadialGradient>
        <LinearGradient id="pedal-arm" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset={0} stopColor="#2a2e31" />
          <Stop offset={0.5} stopColor="#5a6166" />
          <Stop offset={1} stopColor="#2a2e31" />
        </LinearGradient>
        <RadialGradient id="pedal-pivot" cx="35%" cy="30%" r="70%">
          <Stop offset={0} stopColor="#b3babf" />
          <Stop offset={0.55} stopColor="#5a6166" />
          <Stop offset={1} stopColor="#2a2e31" />
        </RadialGradient>
        <Pattern id="footwell-floor" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <Path d="M1 0V10M0 1H10" stroke="#2b3034" strokeWidth={2} />
        </Pattern>
      </Defs>
      <Rect width={artworkWidth} height={artworkHeight} fill="url(#footwell-background)" />
      <G transform="translate(0 64)" fill="none" strokeLinecap="round">
        <Path d="M-10 40C90 20 170 80 400 50" stroke="#3e4347" strokeWidth={12} />
        <Path d="M-10 92C120 120 250 70 400 104" stroke="#5a4a30" strokeWidth={8} />
        <Path d="M-10 130C100 122 290 146 400 126" stroke="#7a2520" strokeWidth={4} />
      </G>
      <Rect y={640} width={artworkWidth} height={204} fill="#1f2326" />
      <Rect y={640} width={artworkWidth} height={204} fill="url(#footwell-floor)" />
      <Path d="M0 640H390" stroke="#4a5055" />
      {[125, 265].map((x) => (
        <G key={x}>
          <Rect x={x - 9} y={480} width={18} height={160} fill="url(#pedal-arm)" />
          <Circle cx={x} cy={640} r={14} fill="url(#pedal-pivot)" />
        </G>
      ))}
    </Svg>
  );
}

/** Keeps the pedal plate aligned with the corresponding shoe's press. */
function Pedal({ left, press }: { left: boolean; press: SharedValue<number> }): React.JSX.Element {
  const pose = useAnimatedStyle(() => {
    const amount = press.get();
    return { transform: [{ translateY: -14 * amount }, { scale: 1 - 0.08 * amount }] };
  });

  return (
    <Animated.View style={[styles.pedal, { left: left ? 55 : 195 }, pose]}>
      <Plate style={styles.pedalPlate} screwAngles={left ? [20, -40, 65, 5] : [-15, 50, 10, -60]}>
        <View style={styles.tread}>
          <Svg width={104} height={76}>
            <Defs>
              <Pattern id="pedal-grooves" width={104} height={7} patternUnits="userSpaceOnUse">
                <Rect width={104} height={4} fill="#1d2124" />
                <Rect width={104} y={4} height={3} fill="#3a4045" />
              </Pattern>
            </Defs>
            <Rect width={104} height={76} fill="url(#pedal-grooves)" />
          </Svg>
        </View>
        <Text className="text-center font-instrument text-[9px] tracking-[1.3px] text-stencil-dim" style={styles.pedalLabel}>
          {left ? 'RUD L' : 'RUD R'}
        </Text>
      </Plate>
    </Animated.View>
  );
}

/** Renders the scaled source artwork and a native close target in the safe-area viewport. */
export const Footwell = memo(function Footwell({ width, height, bias, moving, accessible, heading, onClose }: {
  width: number;
  height: number;
  bias: SharedValue<number>;
  moving: boolean;
  accessible: boolean;
  heading: Ref<ViewInstance>;
  onClose: () => void;
}): React.JSX.Element {
  const { t } = useLingui();
  const elapsed = useSharedValue(0);
  const frame = useFrameCallback(useCallback(({ timeSinceFirstFrame }: { timeSinceFirstFrame: number }): void => {
    'worklet';
    elapsed.set(timeSinceFirstFrame);
  }, [elapsed]), false);
  useEffect(() => {
    elapsed.set(0);
    frame.setActive(moving);
    return () => frame.setActive(false);
  }, [elapsed, frame, moving]);

  const leftPress = useDerivedValue(() => moving ? pedalPress(elapsed.get(), bias.get(), true) : 0);
  const rightPress = useDerivedValue(() => moving ? pedalPress(elapsed.get(), bias.get(), false) : 0);
  const annunciator = useAnimatedStyle(() => ({
    opacity: moving && elapsed.get() % 1200 >= 600 ? 0.3 : 1,
  }));

  // The unscaled close plate needs room below the floor caption even on a short phone.
  const scale = Math.max(0, Math.min(width / artworkWidth, height / artworkHeight, (height - 90) / 740));
  const edge = (width - artworkWidth * scale) / 2;

  return (
    <View
      pointerEvents={accessible ? 'auto' : 'none'}
      accessibilityViewIsModal={accessible}
      accessibilityElementsHidden={!accessible}
      importantForAccessibility={accessible ? 'auto' : 'no-hide-descendants'}
      style={styles.backdrop}
      testID="cockpit-footwell"
    >
      <View style={[styles.artwork, { left: edge, transform: [{ scale }] }]}>
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
          <FootwellBackground />
          <Pedal left press={leftPress} />
          <Pedal left={false} press={rightPress} />
          <Leg left press={leftPress} elapsed={elapsed} moving={moving} />
          <Leg left={false} press={rightPress} elapsed={elapsed} moving={moving} />
          <View style={styles.floorMark}>
            <Text className="font-display text-[14px] tracking-[3.6px] text-stencil">{t`NO STEP`}</Text>
          </View>
          <View style={styles.footprint}>
            <Svg width={34} height={62} viewBox="0 0 34 62">
              <G fill="none" stroke="#c9ccc8" strokeOpacity={0.4} strokeWidth={2}>
                <Path d="M17 2C29 2 32 14 31 26C30 34 24 36 22 42C20 52 24 60 15 60C6 60 9 50 8 42C7 34 3 30 3 22C3 10 8 2 17 2Z" />
                <Path d="M7 12H27M5 18H29M5 24H29M8 46H20M9 52H20" />
              </G>
            </Svg>
          </View>
          <Text style={styles.caption} className="font-instrument text-[9px] tracking-[1.1px] text-stencil-dim">
            {t`TILT PHONE ▸ RUDDER`}
          </Text>
        </View>
        <Plate style={styles.header} screwAngles={[null, null, 30, -55]}>
          <View ref={heading} accessible accessibilityRole="header" accessibilityLabel={t`Cockpit footwell`} style={styles.heading}>
            <Stencil label={t`FWD FOOTWELL`} />
            <Text className="font-instrument text-[9px] tracking-[1.1px] text-stencil-dim">{t`PANEL 12A · OPEN`}</Text>
          </View>
          <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.annunciator, annunciator]}>
            <Text className="font-reading text-[12px] tracking-[2.4px] text-caution" style={styles.laceText}>LACE</Text>
          </Animated.View>
        </Plate>
      </View>
      <Plate style={[styles.closePlate, { right: edge + 12 }]}>
        <KorryKey legend="HOM" lamp={t`CLOSE`} accessibilityLabel={t`Close footwell and return to dashboard`} onPress={onClose} testID="footwell-close" />
      </Plate>
    </View>
  );
});

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: '#08090a' },
  artwork: { position: 'absolute', top: 0, width: artworkWidth, height: artworkHeight, transformOrigin: 'top left' },
  pedal: { position: 'absolute', top: 410, width: 140, height: 120, transformOrigin: '50% 100%' },
  pedalPlate: { flex: 1 },
  tread: { position: 'absolute', left: 18, top: 16, borderRadius: 4, overflow: 'hidden' },
  pedalLabel: { position: 'absolute', left: 0, right: 0, bottom: 9 },
  floorMark: {
    position: 'absolute', top: 672, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 5,
    borderWidth: 2, borderColor: 'rgba(236,233,223,0.8)', opacity: 0.85,
  },
  footprint: { position: 'absolute', top: 662, left: 196, transform: [{ rotate: '18deg' }] },
  caption: { position: 'absolute', top: 726, right: 16 },
  header: {
    height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingHorizontal: 18,
  },
  heading: { gap: 6 },
  annunciator: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 3, borderWidth: 1, borderColor: '#ffb020',
    backgroundColor: 'rgba(255,176,32,0.16)', boxShadow: '0px 0px 10px rgba(255,176,32,0.35)',
  },
  laceText: { textShadowColor: 'rgba(255,176,32,0.8)', textShadowRadius: 6 },
  closePlate: { position: 'absolute', bottom: 12, width: 112, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row' },
});

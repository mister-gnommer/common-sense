import { useFocusEffect } from 'expo-router';
import { memo, useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Text } from 'react-native-svg';

import { scopeGraduations, scopeOffset, vialOffset } from '../level/presentation';
import type { Tilt } from '../level/tilt';

// The mini and detail paths are from the respective handoff SVGs.
const miniScope = {
  box: '0 0 120 120',
  center: 60,
  radius: 54,
  ticks: 'M114 60L109 60M106.8 87L102.4 84.5M87 106.8L84.5 102.4M60 114L60 109M33 106.8L35.5 102.4M13.2 87L17.6 84.5M6 60L11 60M13.2 33L17.6 35.5M33 13.2L35.5 17.6M60 6L60 11M87 13.2L84.5 17.6M106.8 33L102.4 35.5',
  axes: 'M6 60H114M60 6V114',
  cross: 'M55 60H65M60 55V65',
  sweep: 'M60 60L60 6A54 54 0 0 1 101.4 25.3Z',
  sweepLine: 'M60 60L101.4 25.3',
};

const detailScope = {
  box: '0 0 280 280',
  center: 140,
  radius: 130,
  ticks: 'M270 140L260 140M265.6 173.6L260.7 172.4M252.6 205L248.3 202.5M231.9 231.9L224.9 224.9M205 252.6L202.5 248.3M173.6 265.6L172.4 260.7M140 270L140 260M106.4 265.6L107.6 260.7M75 252.6L77.5 248.3M48.1 231.9L55.1 224.9M27.4 205L31.7 202.5M14.4 173.6L19.3 172.4M10 140L20 140M14.4 106.4L19.3 107.6M27.4 75L31.7 77.5M48.1 48.1L55.1 55.1M75 27.4L77.5 31.7M106.4 14.4L107.6 19.3M140 10L140 20M173.6 14.4L172.4 19.3M205 27.4L202.5 31.7M231.9 48.1L224.9 55.1M252.6 75L248.3 77.5M265.6 106.4L260.7 107.6',
  axes: 'M10 140H270M140 10V270',
  cross: 'M128 140H152M140 128V152',
  sweep: 'M140 140L140 10A130 130 0 0 1 239.6 56.4Z',
  sweepLine: 'M140 140L239.6 56.4',
};

const readingColor = '#5df08a';
const referenceColor = '#4fd1e8';

/** Runs the decorative sweep only on the focused, foreground screen. */
const ScopeSweep = memo(function ScopeSweep({ art, paused }: { art: typeof miniScope; paused: boolean }) {
  const [rotation] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    let useInitialSetting = true;
    const preference = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      useInitialSetting = false;
      setReduceMotion(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (useInitialSetting) {
        setReduceMotion(enabled);
      }
    }, () => {
      // The sweep stays static if the platform cannot read its motion preference.
    });
    return () => {
      useInitialSetting = false;
      preference.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (reduceMotion || paused) {
        return;
      }
      const animation = Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 4000,
          easing: Easing.linear,
          isInteraction: false,
          useNativeDriver: true,
        }),
      );
      let running = false;

      /** Stops the loop when the display cannot be seen. */
      const syncForeground = (state: typeof AppState.currentState) => {
        if (state === 'active' && !running) {
          running = true;
          animation.start();
        } else if (state !== 'active' && running) {
          running = false;
          animation.stop();
          animation.reset();
        }
      };

      const appState = AppState.addEventListener('change', syncForeground);
      syncForeground(AppState.currentState);
      return () => {
        appState.remove();
        animation.stop();
        animation.reset();
      };
    }, [paused, reduceMotion, rotation]),
  );

  const angle = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: angle }] }]}>
      <Svg width="100%" height="100%" viewBox={art.box}>
        <Path d={art.sweep} fill={readingColor} fillOpacity={0.12} />
        <Path d={art.sweepLine} stroke={readingColor} strokeOpacity={0.8} />
      </Svg>
    </Animated.View>
  );
});

/** Positions the live marker on the two handoff scopes using the shared tilt scale. */
export function LevelScope({ reading, large = false, paused = false }: {
  reading: Tilt;
  large?: boolean;
  paused?: boolean;
}): React.JSX.Element {
  const art = large ? detailScope : miniScope;
  const graduations = scopeGraduations(art.radius);
  const point = scopeOffset(reading);
  const x = art.center + point.x * art.radius;
  const y = art.center + point.y * art.radius;

  return (
    <View
      className="relative aspect-square w-full"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Svg width="100%" height="100%" viewBox={art.box}>
        <Circle cx={art.center} cy={art.center} r={art.center - 2} fill="#0c1312" />
        <G fill="none" stroke={readingColor}>
          {graduations.map(({ degrees, radius }) => (
            <Circle
              key={degrees}
              cx={art.center}
              cy={art.center}
              r={radius}
              strokeOpacity={radius === art.radius ? 0.7 : 0.33}
            />
          ))}
          <Path d={art.axes} strokeOpacity={0.2} />
          <Path d={art.ticks} strokeOpacity={0.8} strokeWidth={large ? 1.4 : 1} />
        </G>
      </Svg>
      <ScopeSweep art={art} paused={paused} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox={art.box}>
          {large ? (
            <G fill={readingColor} fillOpacity={0.75} fontFamily="B612Mono-Regular" fontSize={9}>
              {graduations.map(({ degrees, radius }) => {
                const atRim = radius === art.radius;
                return (
                  <Text
                    key={degrees}
                    x={art.center + radius + (atRim ? -6 : 3)}
                    y={art.center - 4}
                    textAnchor={atRim ? 'end' : 'start'}
                  >
                    {degrees}°
                  </Text>
                );
              })}
            </G>
          ) : null}
          <Path d={art.cross} stroke={referenceColor} strokeWidth={large ? 2 : 1.5} />
          <Circle cx={x} cy={y} r={large ? 16 : 8} fill={readingColor} fillOpacity={0.18} />
          <Circle cx={x} cy={y} r={large ? 8 : 4} fill={readingColor} />
        </Svg>
      </View>
    </View>
  );
}

/** Draws a bubble that moves toward the raised edge along one axis. */
export function LevelVial({
  degrees,
  vertical = false,
  large = false,
}: {
  degrees: number;
  vertical?: boolean;
  large?: boolean;
}) {
  const offset = vialOffset(degrees);
  const thickness = large ? 18 : 16;
  const halfBubble = large ? 15 : 12;
  const firstMark = large ? '44%' : '42%';
  const secondMark = large ? '56%' : '58%';

  return (
    <View
      className="relative rounded-full border border-level-vial-edge bg-level-vial"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={vertical ? [styles.vertical, { width: thickness }] : [styles.horizontal, { height: thickness }]}
    >
      {vertical ? (
        <>
          <View className="absolute left-0.5 right-0.5 h-px bg-level-vial-mark" style={{ top: firstMark }} />
          <View className="absolute left-0.5 right-0.5 h-px bg-level-vial-mark" style={{ top: secondMark }} />
          <View style={[styles.verticalTrack, { bottom: halfBubble, top: halfBubble }]}>
            <View
              style={[styles.bubble, {
                height: 2 * halfBubble,
                width: '100%',
                marginTop: -halfBubble,
                top: `${50 - offset * 50}%`,
              }]}
            />
          </View>
        </>
      ) : (
        <>
          <View className="absolute bottom-0.5 top-0.5 w-px bg-level-vial-mark" style={{ left: firstMark }} />
          <View className="absolute bottom-0.5 top-0.5 w-px bg-level-vial-mark" style={{ left: secondMark }} />
          <View style={[styles.horizontalTrack, { left: halfBubble, right: halfBubble }]}>
            <View
              style={[styles.bubble, {
                width: 2 * halfBubble,
                height: '100%',
                marginLeft: -halfBubble,
                left: `${50 + offset * 50}%`,
              }]}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  vertical: {
    alignSelf: 'stretch',
    boxShadow: 'inset 3px 0px 4px rgba(0,0,0,0.6)',
  },
  horizontal: {
    width: '100%',
    boxShadow: 'inset 0px 3px 4px rgba(0,0,0,0.6)',
  },
  verticalTrack: { position: 'absolute', left: 2, right: 2 },
  horizontalTrack: { position: 'absolute', top: 2, bottom: 2 },
  bubble: {
    position: 'absolute',
    borderRadius: 8,
    backgroundColor: 'rgba(93,240,138,0.85)',
    boxShadow: '0px 0px 8px rgba(93,240,138,0.8)',
  },
});

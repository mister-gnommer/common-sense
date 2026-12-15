import { StyleSheet } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect, Text } from 'react-native-svg';

/** Swings one untied strand around its eyelet in the handoff's leg coordinates. */
function Lace({ first, elapsed, moving }: {
  first: boolean;
  elapsed: SharedValue<number>;
  moving: boolean;
}): React.JSX.Element {
  const motion = useAnimatedStyle(() => {
    const halfPeriod = first ? 800 : 1100;
    const phase = first ? 0 : Math.PI;
    const angle = moving ? -3 + 13 * Math.cos(elapsed.get() / halfPeriod * Math.PI + phase) : 0;
    return { transform: [{ rotate: `${angle}deg` }] };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: first ? '56px 458px' : '84px 458px' }, motion]}>
      <Svg width={140} height={620} viewBox="0 0 140 620">
        {first ? (
          <>
            <Path d="M56 458C34 484 24 530 30 578C32 594 26 604 22 610" fill="none" stroke="#f6f3ec" strokeWidth={3} strokeLinecap="round" />
            <Rect x={18} y={604} width={6} height={11} rx={2} fill="#9aa0a5" transform="rotate(28 21 609)" />
          </>
        ) : (
          <>
            <Path d="M84 458C98 476 106 506 102 548" fill="none" stroke="#f6f3ec" strokeWidth={3} strokeLinecap="round" />
            <Rect x={99} y={544} width={6} height={11} rx={2} fill="#9aa0a5" transform="rotate(-8 102 549)" />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}

/** Draws the shared jeans and sneaker geometry with the handed-off lace and sticker variants. */
export function Leg({ left, press, elapsed, moving }: {
  left: boolean;
  press: SharedValue<number>;
  elapsed: SharedValue<number>;
  moving: boolean;
}): React.JSX.Element {
  const pose = useAnimatedStyle(() => {
    const amount = press.get();
    return { transform: [{ translateY: -18 * amount }, { scale: 1 - 0.06 * amount }] };
  });

  return (
    <Animated.View style={[styles.leg, { left: left ? 55 : 195 }, pose]}>
      <Svg width={140} height={620} viewBox="0 0 140 620">
        <Path d="M20 0H120L112 300C110 360 108 400 106 420H34C32 400 30 360 28 300Z" fill="#34507d" />
        <Ellipse cx={70} cy={190} rx={30} ry={42} fill="#4a6a9c" fillOpacity={0.45} />
        <Path d="M70 30V408" stroke="#2b446b" strokeWidth={2} />
        <Path d="M26 0L33 416M114 0L107 416" stroke="#c9a24a" strokeOpacity={0.7} strokeDasharray="4 3" />
        <Rect x={30} y={402} width={80} height={24} rx={4} fill="#4d6fa3" />
        <Path d="M32 408H108" stroke="#c9a24a" strokeOpacity={0.7} strokeDasharray="4 3" />
        <Rect x={40} y={424} width={60} height={24} fill="#e6e1d6" />
        <Rect x={40} y={432} width={60} height={4} fill="#9aa0a5" />
        <Path d="M16 530C12 488 30 456 50 448H90C110 456 128 488 124 530Z" fill="#d6d0c2" stroke="#8f897b" strokeWidth={1.5} />
        <Path d="M54 446H86L82 492H58Z" fill="#c8c1b2" stroke="#8f897b" />
        <G fill="#6b665c">
          <Circle cx={56} cy={458} r={2} />
          <Circle cx={84} cy={458} r={2} />
          <Circle cx={57} cy={472} r={2} />
          <Circle cx={83} cy={472} r={2} />
          <Circle cx={58} cy={486} r={2} />
          <Circle cx={82} cy={486} r={2} />
        </G>
        <Path
          d={left ? 'M57 472L82 486M83 472L58 486' : 'M56 458L83 472M84 458L57 472M57 472L82 486M83 472L58 486'}
          stroke="#f6f3ec"
          strokeWidth={3}
          strokeLinecap="round"
        />
        {!left && (
          <G fill="none" stroke="#f6f3ec" strokeWidth={3} strokeLinecap="round">
            <Ellipse cx={61} cy={448} rx={9} ry={5} />
            <Ellipse cx={79} cy={448} rx={9} ry={5} />
            <Path d="M68 451L62 468M72 451L80 470" />
          </G>
        )}
        <Path d="M20 530C22 506 42 496 70 496C98 496 118 506 120 530Z" fill="#ece8de" stroke="#a59f90" />
        <Ellipse cx={left ? 44 : 94} cy={left ? 516 : 514} rx={left ? 9 : 10} ry={4} fill="#8f897b" fillOpacity={0.35} />
        <Rect x={8} y={526} width={124} height={20} rx={9} fill="#efebe2" stroke="#a59f90" />
        <Rect x={14} y={533} width={112} height={3} fill="#c0392b" />
        {!left && (
          <G transform="rotate(10 105 491)">
            <Rect x={91} y={484} width={28} height={14} rx={2} fill="#ffd23f" />
            <Text x={105} y={494.5} textAnchor="middle" fontFamily="B612Mono-Bold" fontSize={8} fill="#1a1a1a">
              9.99
            </Text>
          </G>
        )}
      </Svg>
      {left && (
        <>
          <Lace first elapsed={elapsed} moving={moving} />
          <Lace first={false} elapsed={elapsed} moving={moving} />
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  leg: { position: 'absolute', top: -40, width: 140, height: 620, transformOrigin: '50% 80%' },
});

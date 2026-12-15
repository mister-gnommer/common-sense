import { useId } from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

const plateColors = ['#454b50', '#30353a', '#272b2f'];
const coverColors = ['#2a2f33', '#1f2326'];
const screwPositions = [
  { top: 6, left: 6, angle: 20 },
  { top: 6, right: 6, angle: -35 },
  { bottom: 6, left: 6, angle: 70 },
  { bottom: 6, right: 6, angle: 5 },
];

/** Draws the metal gradient and bevel beneath the interactive or readable contents. */
export function MetalSurface({
  colors,
  radius,
  x2 = '36%',
}: {
  colors: readonly string[];
  radius: number;
  x2?: string;
}) {
  const gradient = useId().replace(/:/g, '');

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[styles.surface, { borderRadius: radius }]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradient} x1="0%" y1="0%" x2={x2} y2="100%">
            {colors.map((color, index) => (
              <Stop key={color} offset={index / (colors.length - 1)} stopColor={color} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradient})`} />
      </Svg>
      <View style={[styles.bevel, { borderRadius: radius }]} />
    </View>
  );
}

/** Reuses the same screw artwork on the instrument and blanking plates. */
function Screw({ angle, style }: { angle: number; style: ViewProps['style'] }) {
  const gradient = useId().replace(/:/g, '');

  return (
    <View style={[styles.screw, style, { transform: [{ rotate: `${angle}deg` }] }]}>
      <Svg width={9} height={9} viewBox="0 0 9 9">
        <Defs>
          <RadialGradient id={gradient} cx="35%" cy="30%" r="70%">
            <Stop offset={0} stopColor="#b3babf" />
            <Stop offset={0.55} stopColor="#5a6166" />
            <Stop offset={1} stopColor="#2a2e31" />
          </RadialGradient>
        </Defs>
        <Circle cx={4.5} cy={4.5} r={4.5} fill={`url(#${gradient})`} />
        <Line x1={1} y1={4.5} x2={8} y2={4.5} stroke="#1b1e20" strokeWidth={1.4} />
      </Svg>
    </View>
  );
}

/** Keeps the plate decoration out of the interaction and accessibility trees. */
export function Plate({ children, style, screwAngles, ...props }: ViewProps & {
  screwAngles?: readonly [number | null, number | null, number | null, number | null];
}): React.JSX.Element {
  return (
    <View {...props} style={[styles.plate, style]}>
      <MetalSurface colors={plateColors} radius={10} />
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      >
        {screwPositions.map(({ angle, ...position }, index) => {
          const rotation = screwAngles ? screwAngles[index] : angle;
          return rotation === null ? null : <Screw key={angle} angle={rotation} style={position} />;
        })}
      </View>
      {children}
    </View>
  );
}

/** Provides the recessed display opening used by live and unavailable readings. */
export function Glass({ children, style, ...props }: ViewProps) {
  return (
    <View {...props} style={[styles.glass, style]}>
      {children}
    </View>
  );
}

export function Stencil({ label }: { label: string }) {
  return (
    <Text className="font-display text-[11px] leading-[13px] tracking-[2.2px] text-stencil" style={styles.stencil}>
      {label}
    </Text>
  );
}

/** Puts the grounded-instrument placard over the surrounding display's striped glass. */
export function InopPlacard({ label, testID }: { label: string; testID?: string }): React.JSX.Element {
  const stripe = useId().replace(/:/g, '');
  return (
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
  );
}

/** Fills an unshipped instrument opening with the handoff's screwed-in cover. */
export function BlankingPlate({
  label,
  status,
  compact = false,
}: {
  label: string | null;
  status: string;
  compact?: boolean;
}) {
  return (
    <View style={[styles.blanking, compact && styles.compactBlanking]}>
      <MetalSurface colors={coverColors} radius={6} x2="18%" />
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      >
        <Screw angle={30} style={{ top: '50%', left: 6, marginTop: -4.5 }} />
        <Screw angle={-50} style={{ top: '50%', right: 6, marginTop: -4.5 }} />
      </View>
      {label ? (
        <Text
          className="text-center font-display uppercase text-stencil-dim"
          style={compact ? styles.compactBlankingLabel : styles.blankingLabel}
        >
          {label}
        </Text>
      ) : null}
      <Text className="text-center font-instrument text-[9px] uppercase tracking-[1.8px] text-caution">
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  surface: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  bevel: {
    ...StyleSheet.absoluteFill,
    borderTopColor: 'rgba(255,255,255,0.14)',
    borderTopWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1,
  },
  screw: {
    position: 'absolute',
    height: 9,
    width: 9,
    borderRadius: 4.5,
    boxShadow: '0px 1px 1px rgba(0,0,0,0.8)',
  },
  plate: {
    borderRadius: 10,
    backgroundColor: '#30353a',
    boxShadow: '0px 2px 5px rgba(0,0,0,0.7)',
  },
  glass: {
    borderRadius: 6,
    backgroundColor: '#0a0c0d',
    boxShadow: 'inset 0px 2px 7px rgba(0,0,0,0.95), inset 0px 0px 0px 1px rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  stencil: { includeFontPadding: false },
  blanking: {
    flex: 1,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 15,
    paddingVertical: 5,
    gap: 4,
    borderRadius: 6,
    backgroundColor: '#1f2326',
    boxShadow: '0px 0px 0px 1px #121517, 0px 2px 3px rgba(0,0,0,0.6)',
  },
  compactBlanking: { paddingHorizontal: 13, gap: 2 },
  blankingLabel: { fontSize: 10, letterSpacing: 1.4 },
  compactBlankingLabel: { fontSize: 8, letterSpacing: 0.65 },
});

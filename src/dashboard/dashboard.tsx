import { useLingui } from '@lingui/react/macro';
import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, type TextInstance, View, type ViewInstance } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { InstrumentPanel } from '../components/instrument-panel';
import { Footwell } from '../footwell/footwell';
import { rudderBias } from '../footwell/motion';
import { Peek } from '../footwell/peek';
import { useFootwellReveal } from '../footwell/use-footwell-reveal';
import { useLevelReading } from '../level/use-level-reading';
import type { InstrumentCode } from './instruments';

type RowInstrumentCode = Exclude<InstrumentCode, 'LVL'>;

const instrumentRows: readonly [readonly RowInstrumentCode[], readonly RowInstrumentCode[]][] = [
  [['SPD'], ['ACC']],
  [['LGT', 'BAR'], ['GRV']],
  [['MAG', 'NFC'], ['TMP']],
];

/** Keeps the other instruments out of the Level reading's update cycle. */
const InstrumentRows = memo(function InstrumentRows({ paused }: { paused: boolean }): React.JSX.Element {
  return (
    <View className="flex-1 gap-2.5">
      {instrumentRows.map(([left, right]) => (
        <View key={left[0]} className="min-h-[146px] flex-1 flex-row gap-2.5">
          {[left, right].map((column) => (
            <View key={column[0]} className="min-w-0 flex-1 gap-2.5">
              {column.map((code) => <InstrumentPanel key={code} code={code} paused={paused} />)}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

/** Keeps the dashboard mounted above the footwell and shares its Level session. */
export function Dashboard(): React.JSX.Element {
  const { t } = useLingui();
  const { state: level } = useLevelReading();
  const reveal = useFootwellReveal();
  const bias = useSharedValue(0);
  const currentBias = rudderBias(level);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const footer = useRef<TextInstance>(null);
  const heading = useRef<ViewInstance>(null);
  const restoreFocus = useRef(false);
  const open = reveal.visiblePhase === 'footwell';
  const dashboard = reveal.visiblePhase === 'dashboard';
  const covered = open || reveal.visiblePhase === 'opening' || reveal.visiblePhase === 'closing';

  useEffect(() => bias.set(currentBias), [bias, currentBias]);

  useEffect(() => {
    if (covered) {
      restoreFocus.current = true;
    }
    if (!reveal.active || (!open && (!dashboard || !restoreFocus.current))) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      const target = open ? heading.current : footer.current;
      if (target) {
        AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
      }
      restoreFocus.current = open;
    });
    return () => cancelAnimationFrame(frame);
  }, [covered, dashboard, open, reveal.active]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View
        style={styles.viewport}
        onLayout={({ nativeEvent: { layout: { width, height } } }) => {
          reveal.viewport.set(height);
          setSize({ width, height });
        }}
      >
        {covered ? (
          <GestureDetector gesture={reveal.closePan}>
            <Footwell
              {...size}
              bias={bias}
              moving={open && reveal.active && !reveal.reduceMotion}
              accessible={open}
              heading={heading}
              onClose={reveal.close}
            />
          </GestureDetector>
        ) : <Peek {...size} />}
        <Animated.View
          pointerEvents={covered ? 'none' : 'auto'}
          accessibilityElementsHidden={covered}
          importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
          style={[styles.panel, reveal.panelStyle]}
        >
          <GestureDetector gesture={reveal.scrollGesture}>
            <Animated.ScrollView
              contentContainerStyle={styles.content}
              contentInsetAdjustmentBehavior="never"
              scrollEventThrottle={16}
              onScroll={reveal.onScroll}
              onContentSizeChange={(_width, height) => reveal.content.set(height)}
            >
              <View className="w-full max-w-[500px] flex-1 self-center gap-2.5 px-3 pt-3">
                <View className="min-h-11 justify-center gap-1 px-1">
                  <Text
                    accessibilityRole="header"
                    className="font-display text-[17px] uppercase tracking-[2.7px] text-stencil"
                  >
                    Common Sense
                  </Text>
                  <Text className="font-instrument text-[9px] tracking-[1.4px] text-panel-muted">
                    {t`SENSOR PANEL · v0.1`}
                  </Text>
                </View>
                <InstrumentPanel code="LVL" level={level} sweepPaused={open || reveal.reduceMotion} />
                <InstrumentRows paused={open} />
                <GestureDetector gesture={reveal.footerPan}>
                  <View className="pb-3" onLayout={({ nativeEvent }) => reveal.footer.set(nativeEvent.layout.height)}>
                    <Text
                      ref={footer}
                      accessible
                      testID="dashboard-footer"
                      className="min-h-5 text-center font-instrument text-[9px] leading-5 tracking-[1.8px] text-panel-muted"
                    >
                      {t`OFFLINE · AD-FREE · OPEN SOURCE`}
                    </Text>
                  </View>
                </GestureDetector>
              </View>
            </Animated.ScrollView>
          </GestureDetector>
          {!covered && (
            <Animated.View pointerEvents="none" style={[styles.lip, reveal.lipStyle]}>
              <Svg width="100%" height={30}>
                <Defs>
                  <LinearGradient id="panel-shadow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset={0} stopColor="#000" stopOpacity={0.85} />
                    <Stop offset={1} stopColor="#000" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height={30} fill="url(#panel-shadow)" />
              </Svg>
            </Animated.View>
          )}
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, direction: 'ltr', backgroundColor: '#1a1d1f' },
  viewport: { flex: 1, overflow: 'hidden' },
  panel: { ...StyleSheet.absoluteFill, backgroundColor: '#1a1d1f' },
  content: { flexGrow: 1 },
  lip: {
    position: 'absolute', top: '100%', left: 0, right: 0, borderTopWidth: 6, borderTopColor: '#0c0e0f',
  },
});

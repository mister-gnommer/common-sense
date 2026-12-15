import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AccessibilityInfo, AppState, BackHandler, type ViewStyle } from 'react-native';
import { GestureStateManager, type NativeGesture, type PanGesture, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import {
  type AnimatedStyle, cancelAnimation, ReduceMotion, type ScrollHandlerProcessed, type SharedValue,
  useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { runOnUISync, scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { backAction, canLift, opensFootwell, type RevealPhase, resistedLift, settledPhase } from './reveal';

/** Plays feedback once when a transition is accepted. */
function impact(style: ImpactFeedbackStyle): void {
  void impactAsync(style).catch(() => undefined);
}

/** Owns gesture arbitration and panel transitions on the UI thread. */
export function useFootwellReveal(): {
  active: boolean;
  reduceMotion: boolean;
  visiblePhase: RevealPhase;
  scrollGesture: NativeGesture;
  footerPan: PanGesture;
  closePan: PanGesture;
  onScroll: ScrollHandlerProcessed;
  panelStyle: AnimatedStyle<ViewStyle>;
  lipStyle: AnimatedStyle<ViewStyle>;
  viewport: SharedValue<number>;
  content: SharedValue<number>;
  footer: SharedValue<number>;
  close: () => void;
} {
  const phase = useSharedValue<RevealPhase>('dashboard');
  const lift = useSharedValue(0);
  const viewport = useSharedValue(0);
  const footer = useSharedValue(0);
  const content = useSharedValue(0);
  const scrollY = useSharedValue(0);
  const scrolling = useSharedValue(false);
  const startY = useSharedValue(0);
  const closeStartY = useSharedValue(0);
  const enabled = useSharedValue(false);
  const reduced = useSharedValue(true);
  const [visiblePhase, setVisiblePhase] = useState<RevealPhase>('dashboard');
  const [active, setActive] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);

  /** Moves to the given settled state and cancels any in-flight spring. */
  const settle = useCallback((target: 'dashboard' | 'footwell'): void => {
    'worklet';
    cancelAnimation(lift);
    lift.set(target === 'dashboard' ? 0 : 1);
    phase.set(target);
  }, [lift, phase]);

  /** Blocks duplicate inputs while the panel is between its settled positions. */
  const transition = useCallback((next: 'returning' | 'opening' | 'closing'): void => {
    'worklet';
    const target = settledPhase(next);
    phase.set(next);
    if (reduced.get()) {
      settle(target);
      return;
    }
    lift.set(withSpring(target === 'dashboard' ? 0 : 1, {
      damping: 24,
      stiffness: 280,
      overshootClamping: true,
      reduceMotion: ReduceMotion.Never,
    }, (finished) => {
      if (finished && phase.get() === next) {
        phase.set(target);
      }
    }));
  }, [lift, phase, reduced, settle]);

  /** Sends one close to the animation even if two close inputs overlap. */
  const close = useCallback((): void => {
    'worklet';
    const current = phase.get();
    if (enabled.get() && (current === 'opening' || current === 'footwell')) {
      transition('closing');
      scheduleOnRN(impact, ImpactFeedbackStyle.Light);
    }
  }, [enabled, phase, transition]);

  const scrollGesture = useNativeGesture();
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => scrollY.set(event.contentOffset.y),
    onBeginDrag: () => scrolling.set(true),
    onEndDrag: () => scrolling.set(false),
    onMomentumBegin: () => scrolling.set(true),
    onMomentumEnd: (event) => {
      scrollY.set(event.contentOffset.y);
      scrolling.set(false);
    },
  });

  const footerPan = usePanGesture({
    block: scrollGesture,
    enabled,
    activeOffsetY: -6,
    failOffsetY: 6,
    failOffsetX: [-12, 12],
    maxPointers: 1,
    onTouchesDown: ({ handlerTag, changedTouches }) => {
      'worklet';
      const touch = changedTouches[0];
      if (!touch || !enabled.get() || phase.get() !== 'dashboard'
        || !canLift(viewport.get(), content.get(), footer.get(), scrollY.get(), scrolling.get())) {
        GestureStateManager.fail(handlerTag);
        return;
      }
      startY.set(touch.absoluteY);
    },
    onActivate: ({ absoluteY }) => {
      'worklet';
      if (enabled.get() && phase.get() === 'dashboard') {
        phase.set('pulling');
        lift.set(resistedLift(startY.get() - absoluteY, viewport.get()));
      }
    },
    onUpdate: ({ absoluteY }) => {
      'worklet';
      if (phase.get() === 'pulling') {
        lift.set(resistedLift(startY.get() - absoluteY, viewport.get()));
      }
    },
    onDeactivate: ({ absoluteY, velocityY, canceled }) => {
      'worklet';
      if (phase.get() !== 'pulling') {
        return;
      }
      if (opensFootwell(startY.get() - absoluteY, -velocityY, viewport.get(), canceled)) {
        transition('opening');
        scheduleOnRN(impact, ImpactFeedbackStyle.Heavy);
      } else {
        transition('returning');
      }
    },
  });

  const closePan = usePanGesture({
    enabled,
    activeOffsetY: 6,
    failOffsetY: -6,
    failOffsetX: [-12, 12],
    maxPointers: 1,
    onTouchesDown: ({ handlerTag, changedTouches }) => {
      'worklet';
      const touch = changedTouches[0];
      if (!touch || phase.get() !== 'footwell') {
        GestureStateManager.fail(handlerTag);
        return;
      }
      closeStartY.set(touch.absoluteY);
    },
    onDeactivate: ({ absoluteY, canceled }) => {
      'worklet';
      if (!canceled && absoluteY - closeStartY.get() >= viewport.get() / 8) {
        close();
      }
    },
  });

  useAnimatedReaction(
    () => phase.get(),
    (current) => scheduleOnRN(setVisiblePhase, current),
  );

  useFocusEffect(useCallback(() => {
    let generation = 0;
    let focused = true;

    /** Refreshes the preference without applying a stale foreground query. */
    function updatePreference(value: boolean): void {
      generation += 1;
      setReduceMotion(value);
      scheduleOnUI((next) => {
        'worklet';
        reduced.set(next);
        if (next && phase.get() !== 'pulling') {
          settle(settledPhase(phase.get()));
        }
      }, value);
    }

    /** Cancels an unaccepted pull and completes accepted transitions when backgrounded. */
    function syncForeground(state: typeof AppState.currentState): void {
      const foreground = state === 'active';
      setActive(foreground);
      scheduleOnUI((next) => {
        'worklet';
        enabled.set(next);
        if (!next) {
          settle(settledPhase(phase.get()));
          scrolling.set(false);
        }
      }, foreground);
      const query = ++generation;
      if (foreground) {
        void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
          if (focused && query === generation) {
            updatePreference(value);
          }
        }, () => undefined);
      }
    }

    const preference = AccessibilityInfo.addEventListener('reduceMotionChanged', updatePreference);
    const foreground = AppState.addEventListener('change', syncForeground);
    const back = BackHandler.addEventListener('hardwareBackPress', () => runOnUISync(() => {
      'worklet';
      const action = backAction(phase.get());
      if (action === 'cancel') {
        transition('returning');
      } else if (action === 'close') {
        close();
      }
      return action !== 'navigate';
    }));
    syncForeground(AppState.currentState);

    return () => {
      focused = false;
      setActive(false);
      foreground.remove();
      preference.remove();
      back.remove();
      scheduleOnUI(() => {
        'worklet';
        enabled.set(false);
        settle('dashboard');
        scrolling.set(false);
      });
    };
  }, [close, enabled, phase, reduced, scrolling, settle, transition]));

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -lift.get() * viewport.get() }],
  }));
  const lipStyle = useAnimatedStyle(() => ({ opacity: lift.get() > 0 ? 1 : 0 }));

  const closeFromKey = useCallback((): void => scheduleOnUI(close), [close]);

  return {
    active, reduceMotion, visiblePhase, scrollGesture, footerPan, closePan, onScroll, panelStyle, lipStyle,
    viewport, content, footer, close: closeFromKey,
  };
}

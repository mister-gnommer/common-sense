# Design

## Context

The home route renders a safe-area `ScrollView` with a localized footer. `InstrumentPanel` renders the live `LVL` and `SPD` panels and the placeholders for upcoming instruments. Level readings use a route-focused accelerometer session and are adjusted for display using the saved reference. `Plate`, `MetalSurface`, and `Stencil` are shared. The Korry-style key is private to the Level reference plate.

## Goals / Non-Goals

**Goals**

- Lift the existing dashboard as a unit and keep its scroll position, calibration, and navigation intact.
- Preserve the handed-off shapes at phone sizes and make the reveal usable without a live motion reading.

**Non-Goals**

- Changes to the instrument grid, Level calibration, or sensor availability rules.
- Prototype pedal controls, persisted footwell state, or an additional app route.

## Decisions

1. **Keep the footwell behind the home screen.** A home-owned component outside the route directory translates the mounted dashboard and manages the reveal. Keeping the dashboard mounted preserves the scroll position. A separate router screen would require coordinating the peek across routes. Hide dashboard touches and accessibility focus from the start of opening until the panel settles back. Expose a localized footwell heading and `HOM` after the reveal. Route `HOM`, downward swipe, and Android Back through one close action that accepts each close once. While peeking, Back cancels the pull. It closes during opening or while open, is consumed during closing, and follows normal navigation once the dashboard is settled. On route blur, reset the reveal to the dashboard. On app inactivity, cancel an uncommitted pull and settle any accepted opening or closing to its target. Cleanup and resume do not emit haptics.

2. **Let the footer own the upward pull.** Claim an upward pan only if it begins on the fully visible footer or its padding once the dashboard has settled at the end of its scroll range. A non-scrolling dashboard qualifies immediately. Start on directional upward movement with no hold. Use the safe-area scroll viewport to normalize net travel at release, and compute a separate, resisted visual offset. At half-height travel, aim to expose roughly the lower quarter of the viewport. An unsuccessful pull springs back. The open scene accepts a downward dismissal of at least one eighth of the usable viewport without a release-speed threshold. Use Gesture Handler and Reanimated for scroll arbitration and transforms, with Expo Haptics for best-effort feedback. Confirm installed Expo SDK and compatible versions before selecting and pinning any new dependencies.

3. **Port the artwork onto the shipped cockpit.** Port the cable and rivet geometry from [Peek.dc.html](../../../docs/common-sense-easter-egg/source/Peek.dc.html) and the legs, sneakers, lace pivots, and footprint from [Footwell.dc.html](../../../docs/common-sense-easter-egg/source/Footwell.dc.html) to `react-native-svg` one-to-one in their source coordinates. Fit the `390 × 844` artwork to the usable space as a unit so the shoes, pedal plates, arms, pivots, and diamond floor stay aligned. Reserve at least 44 × 44 dp in the safe area for the native `HOM` key at the lower right, independent of artwork scaling. Use bundled B612 and local scene colors. Reuse the cockpit plate, screw, and stencil styling and extract the existing Korry key presentation for Level and `HOM`. The beta dashboard replaces the sample instruments in the peek, and the footwell shows only `HOM` on a compact plate. Keep the placard and panel lip, footwell header, floor marking and caption, and `HOM` lamp. Localize the scene header, placard, `NO STEP`, `TILT PHONE ▸ RUDDER`, `CLOSE`, and spoken labels through Lingui. Keep the `LACE`, `HOM`, and `RUD L`/`RUD R` markings and the drawn `9.99` sticker. Compare a static footwell pose and a peek exposing one quarter of the viewport to the handed-off screenshots.

4. **Share the dashboard motion session.** Give the dashboard one owner for the existing Level reading hook. Derive calibrated readings for the tile and pass the same fresh, filtered roll before calibration to the open footwell. A second subscription would repeat the availability check, sampling, and filtering. Preserve the detail route's focus-based session and the current foreground, display, and freshness checks. Pause the dashboard's Level sweep while the panel is fully hidden, retain the roll stream, and resume the sweep when the panel reappears if Reduce Motion permits. Map roll to a bias clamped at ±6° and blend the opposing pedal loops toward a pressed/resting pair. Use zero bias for waiting or unavailable motion. Keep the 1.6 s alternating loop, the two lace timings, and the 1.2 s stepped LACE blink. Stop scene motion when hidden or inactive. Read Reduce Motion on entry, observe changes, and refresh after foregrounding so a change with the scene open applies immediately. With Reduce Motion on, keep direct touch tracking, settle any automatic transition immediately, and use the static footwell pose regardless of tilt.

## Risks / Trade-offs

- The footer can scroll offscreen on short phones → keep it in the current scroll content and test both scrolling to it and pulling from it. Check iOS and Android system gesture navigation on phones.
- Fixed canvas coordinates can crop a shoe or overlap the controls → scale the scene as a unit in the available space and check compact and reference-size portrait layouts.
- Native dependency changes can invalidate an existing development build → build for the installed SDK and verify both platforms before release.
- Physical iOS checks need an iPhone and a signed build made locally with Xcode or remotely with EAS Build → confirm access and record any checks that are still pending. [Expo iOS build setup](https://docs.expo.dev/get-started/set-up-your-environment/?device=physical&mode=development-build&platform=ios)

## Migration Plan

Footwell state is local to the mounted home screen. Existing installations need no storage migration. A rollback removes the reveal while keeping saved Level data.

## Verification

- Expo SDK 58.1.2's bundled dependency manifest matches the pinned Gesture Handler, Reanimated, Worklets, and Haptics versions. Expo's live compatibility check reports updates for the existing Expo and Expo Router pins.
- The gesture boundary and interruption tests, roll direction and clamping tests, and controlled Level sensor stall test passed. Lint, typecheck, Lingui sync and Polish coverage, and OpenSpec validation passed. Expo exported production JavaScript and bundled assets for Android and iOS.
- On 2026-12-15, the merged Android development build (`7f8aa1f`) installed on a Samsung Galaxy A55 running Android 17. All eight Maestro flows passed, covering Level navigation, calibration recall after relaunch, both Level sensor states, and Speed's live, permission, and unavailable states.
- The maintainer passed the manual checks on the merged Android development build. These covered the short peek, full reveal, haptics, left and right pedal response, return with `HOM`, swipe and Back, Reduce Motion, and TalkBack in Polish. The dashboard returned to its prior scroll position with `M2` still selected, and the Level tile opened as usual.
- The maintainer cold-launched the packaged Android release on the Galaxy A55 on 2026-12-15 with networking off and Metro stopped. The footer gesture and `HOM` instructions reproduced the reveal and return offline.
- Compared the Android peek and static footwell to the handoff previews at the Galaxy's native size and with a 320 dp wide viewport. The peek uses the live dashboard. The static scene retains the handoff artwork, with side margins on the compact viewport and a lower-right plate containing only `HOM`.
- A drag from the partly visible footer finished scrolling on the compact viewport. A short pull exposed the peek and returned on release on both layouts. Android Home took priority at the bottom edge.
- Android Back canceled entry, overlapping Back presses settled at the dashboard, and Back from the settled dashboard went to the launcher. Navigating to Level canceled the pull. After backgrounding, an unaccepted pull returned to the dashboard, an accepted open settled at the footwell, and an accepted close settled at the dashboard.
- With the unavailable Level fixture, the footwell opened, animated, and returned to the unavailable tile. Enabling Reduce Motion while the packaged scene was open stopped the movement, kept `LACE` lit, and made `HOM` return immediately without relaunching.
- The compact `HOM` target measured about 76 × 58 dp, and the Android accessibility tree exposed the English heading and close label. The maintainer verified Polish TalkBack.
- Speed pauses while the footwell fully covers the dashboard and resumes when the dashboard reappears.

## Release Notes

Keep the footer gesture out of the public README. Use the draft below in TestFlight App Review information for an external beta or in Notes for Review for an App Store submission. [TestFlight test information](https://developer.apple.com/help/app-store-connect/test-a-beta-version/provide-test-information/) · [App Review Guidelines, sections 2.3.1 and 2.5.19](https://developer.apple.com/app-store/review/guidelines/)

Draft for review. Open the dashboard, scroll to the `OFFLINE · AD-FREE · OPEN SOURCE` footer if needed, and let scrolling settle. With the footer fully visible, drag upward from it by at least half the usable screen height and release. A decorative pilot's footwell appears. With Reduce Motion off, tilt the phone left or right to move the pedals. With Reduce Motion on, the pedals stay still and `LACE` stays lit. Tap `HOM` or swipe down to return.

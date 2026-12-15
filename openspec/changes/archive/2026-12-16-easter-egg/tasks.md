# Tasks

Physical iOS checks apply when a signed build and device are available. [Project rules](../../../AGENTS.md#mobile-development)

## 1. Dashboard reveal and return

- [x] 1.1 Check the installed Expo SDK and version-matched docs. Pin compatible gesture, animation, and haptic dependencies with exact versions. Identify access to a signed iPhone build and verify that development builds install on both platforms.
- [x] 1.2 Wire the footer pan and resisted peek to the mounted dashboard. Test exact distance and velocity boundaries, single-condition flicks, reversal, and cancellation with deterministic gesture inputs. On compact and reference-size phones, verify a drag from the partly visible footer finishes scrolling, a short eligible pull exposes the peek, and the OS retains bottom-edge swipes.
- [x] 1.3 Add the shared close action and open/close haptics. Verify Back during entry and after the dashboard settles, overlapping close inputs, cancellation on route blur, and backgrounding during a pull or an accepted open or close. Check one heavy haptic per accepted open and one light haptic per accepted close on supported hardware.
- [x] 1.4 During the phone checks, open the footwell with `M2` active and dismiss it with `HOM`, a downward swipe, and Android Back where supported. On a compact scrollable layout, confirm that closing restores the nonzero scroll position, then verify `M2` is still active and the Level tile opens as usual.

## 2. Footwell scene

- [x] 2.1 Port the peek and footwell source geometry and reuse the cockpit styling and Korry key presentation for `HOM`. Compare a quarter-height peek and a static footwell pose at compact and reference-size portrait layouts to both handoff previews. Record differences or any pending visual verification.
- [x] 2.2 Localize the scene text and accessibility labels through Lingui. Run `npm run i18n:check`. Verify the `HOM` target remains at least 44 × 44 dp on a compact phone and check screen reader behavior in English and Polish.

## 3. Motion

- [x] 3.1 Share one focused Level reading session on home and feed its unadjusted roll to the scene. Verify the covered dashboard sweep pauses and resumes when the dashboard reappears. Test roll direction, clamping, and a return to neutral after a controlled sensor stall with nonzero roll. Verify the footwell opens and closes with the existing unavailable development fixture. On physical iOS and Android phones, use a clearly nonzero Level reference and a pose where calibrated and physical roll predict different pedals.
- [x] 3.2 Animate alternating feet and pedals, independent lace swings, and the LACE blink. Verify neutral, tilted, and unavailable states in a running build. Toggle Reduce Motion in system settings while the scene is open and verify the static pose, steady light, and immediate transitions on return without relaunching.

## 4. Integrated verification

- [x] 4.1 Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run i18n:check`, and the existing Android Maestro suite for Level navigation and calibration regressions.
- [x] 4.2 Cold-launch installed iOS and Android builds with packaged JavaScript and assets, networking off, and Metro stopped. Verify the full reveal and return, and record any phone checks still pending for lack of a build or device.
- [x] 4.3 Verify that the draft App Review instructions in `design.md` reproduce the footer gesture and return in the bundled build.

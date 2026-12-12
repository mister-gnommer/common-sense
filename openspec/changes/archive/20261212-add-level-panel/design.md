# Design

## Context

`InstrumentPanel` registers Level as the first live instrument. The dashboard and Level detail route already share a tilt model and fixture selection. The root Expo Router stack provides Lingui, the B612 fonts, and the dashboard theme. The project pins Expo SDK 58. See the [proposal](proposal.md) for scope.

## Goals / Non-Goals

**Goals.** Match the approved cockpit handoff on both screens with one shared tilt model and predictable readings for verification.

**Non-goals.** This slice uses degrees on native Android and iOS. Calibration, percent units, the `COF` link, and live readings for the other instruments are separate scope.

## Decisions

- **Use the native accelerometer.** Pin the SDK 58-compatible `expo-sensors` version in the manifest and lockfile. A filtered accelerometer vector gives Level a gravity reference on stable surfaces. The package's DeviceMotion implementation requires more sensor hardware and handles Android activity recognition permission. At the planned 20 Hz, Accelerometer uses direct subscription on Android and iOS. Check availability first and surface read failures through the unavailable state. Render unavailable on web, where this SDK's accelerometer reports orientation angles. [Expo SDK 58 Accelerometer](https://docs.expo.dev/versions/v58.0.0/sdk/accelerometer/)
- **Convert samples in a pure function.** Normalize the platform acceleration polarity to one portrait coordinate convention. Right-edge-up is positive roll and top-edge-up is positive pitch. Seed the low-pass filter with the first valid sample and reject non-finite or near-zero vectors. Compute signed angles from each horizontal gravity component against the magnitude of the other two components. Use the absolute normal component for inclination so either face reads zero when horizontal. Format the rounded value using the active locale and the sign rules in the spec.
- **Keep the phone UI in portrait.** Set `expo.orientation` to `portrait`. Android can override the portrait lock on large displays, including unfolded phones. Watch the Android screen dimensions and show a localized unavailable state on landscape displays and on portrait displays at least 600 dp wide. Stop the sensor session there and start it fresh when the display is supported again. [Android orientation restrictions](https://developer.android.com/develop/adaptive-apps/guides/app-orientation-aspect-ratio-resizability)
- **Subscribe only on the focused Level view in the foreground.** Put availability, subscription cleanup, and reading timeouts in a session module that accepts a sensor and scheduler for Node tests. A small route-focused hook provides the native sensor and stops the session on blur, background, or unmount. Ignore results from obsolete sessions, start fresh on focus or resume, and let an active session recover when valid readings resume.
- **Port the cockpit surfaces from the HTML.** Use the [home](../../../../docs/common-sense-design/design/preview/home.html), [Level](../../../../docs/common-sense-design/design/preview/level.html), and [states](../../../../docs/common-sense-design/design/preview/states.html) HTML and their matching PNG previews. Share the metal plate, corner screws, recessed glass, stencil labels, vials, and blanking plate where used on both screens. Match the handoff's gradients, shadows, B612 typography, and colors. Use the 390 × 844 artboard, 12 px screen padding, 10 px gaps, and 44 px header controls as the portrait baseline. Respect device safe areas and allow scrolling on smaller screens or with larger text.
- **Restore the dashboard layout.** Use the compact header and footer, a 196 px Level plate at the reference size, and the two-column instrument grid. Match the mini scope and vial arrangement, with `REF ◆ DEF` by the readings. Put `TAP ▸ DETAILS` or `DOTKNIJ ▸ SZCZEGOLY` at the right of the plate header in small, dim B612 Mono. Use screwed-in SOON blanking plates in all eight unreleased slots. Give waiting Level data a distinct standby treatment. Give unavailable Level data striped glass and an angled `INOP` placard with a localized reason that matches the known status.
- **Restore the detail layout.** Use the handoff's `‹ HOM` control with a localized accessible name, centered `LVL`, and fixed cyan `° DEG`. Keep the return path after direct entry. In the `SCOPE` plate, place `REF ◆ DEF` in the label row, the pitch vial to the right of the scope, and the roll vial underneath. Use the handoff's separate glass readout strip with dividers and off-white `TILT`. Put a compact `REF` blanking plate beneath it for upcoming calibration.
- **Register a native link scheme.** Set `expo.scheme` to `common-sense` for direct entry in native builds. Maestro opens the same route through Expo Go's `exp://` links.
- **Keep the stack background dark.** Use the dashboard color in the navigation theme and the full-screen view behind the stack. Fade between screens. The dark view covers gaps while Android mounts a screen.
- **Port the scope artwork.** Pin the SDK 58-compatible `react-native-svg` version in the manifest and lockfile. Keep the handoff's mini and detail view boxes, tick geometry, cyan center cross, and marker halo. Derive the rings, detail labels, and dot position from the same scale, with 3° at the rim. Keep the four-second sweep independent of sensor updates, pause it when the screen is inactive, and show it static with Reduce Motion. [Expo SDK 58 SVG](https://docs.expo.dev/versions/v58.0.0/sdk/svg/)
- **Scale the instruments independently.** Use overall inclination for the scope radius and roll and pitch for its direction. Scale each vial by its own axis. Keep the two instrument layouts left-to-right even when the OS mirrors controls for a right-to-left locale, so roll still follows the physical edge. Clamp markers at the gauge limits and keep the shared 15° vial range in one constant so it can be adjusted after a visual check. Localize status, labels, accessible measurement units, and the return control through Lingui. Expose live values when focused and reserve live announcements for status transitions.
- **Use repeatable states for verification.** Keep the `live`, `waiting`, and `unavailable` fixtures and add a near-level pose with the handoff's +0.4° roll and −1.2° pitch. Gate fixture selection on `__DEV__` and `EXPO_PUBLIC_LEVEL_FIXTURE`. Preserve the existing steeper fixture for testing the scope limit and the existing Maestro selectors where practical. Fully reload after changing the fixture. [Expo environment variables](https://docs.expo.dev/guides/environment-variables/) · [Maestro openLink](https://docs.maestro.dev/reference/commands-available/openlink)

## Approved departures from the handoff

- The dashboard hint opens details. The detail unit indicator stays on degrees. A compact `REF` blanking plate represents the future calibration keys. The header uses the compact title and subtitle with the `COF` link deferred.
- Unreleased dashboard instruments use the SOON state from the handoff. Both Level screens keep the agreed 3° scope and 15° vial limits, English dot and Polish comma formatting, and the existing sensor calculation.

## Risks / Trade-offs

- Hand motion or vibration can skew accelerometer tilt. Smooth readings and evaluate accuracy on stable surfaces.
- An available sensor can stop delivering valid readings. Expire the last sample and show an unavailable status until fresh data returns.
- Axis signs can differ between platforms. Test the conversion with independent right-edge and top-edge fixtures for each platform and check both axes on a physical phone.

## Device verification

Capture both running screens in portrait with the near-level fixture at a viewport comparable to the handoff. Compare them side by side with `home.png` and `level.png`, checking panel proportions, surface treatment, stencil labels, gauge positions, and readout hierarchy. Check the steeper fixture, waiting and unavailable states, Polish copy, and Reduce Motion. Compare the blanking plates and unavailable treatment with `states.png`. Record differences and mark visual verification pending if a running build is unavailable.

Run `npm run test:maestro` on Android during verification. The runner starts Metro for each fixture and reaches it through ADB reverse forwarding. Check that Android Back returns to the dashboard in one step after rapid taps and that `HOM` returns after direct entry or entry in either non-live state. Record the device run as pending when the required Android target or Maestro runtime is unavailable.

On Android, repeatedly open Level and return with `HOM` and Android Back. Watch for a white frame or strip during either transition. Check Expo Go and a native build when available.

For physical-phone acceptance, load the app in portrait with the fixture off, then disconnect from the internet. Turn the phone sideways with auto-rotate enabled on both screens and check that they stay in portrait. Check horizontal, independent roll and pitch, and fresh readings after returning from the background. Compare the scope and vials at tilts below 3° and between 3° and 15° to see whether the wider vial travel is useful. Record the platform and run method with the result.

On an Android foldable, switch between the supported outer display and a large inner display to check the unavailable state and fresh readings after folding. With the phone in a right-to-left locale, check that positive roll still moves the bubble and scope dot right.

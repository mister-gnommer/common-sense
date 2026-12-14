# Tasks

## 1. Location and measurements

- [x] 1.1 Pin and install the SDK 58-compatible `expo-location` package and configure foreground access through Expo app config. Verify Expo dependency compatibility and inspect the generated Android and iOS permission configuration for when-in-use access.
- [x] 1.2 Implement pure speed conversion, freshness, `MAX` and `AVG`, and trend logic. Add Node tests for stationary zero, unit conversion and rounding, missing accuracy, invalid and duplicate updates, future timestamps and the 10-second expiry boundary, trend direction and reset, and session statistics.
- [x] 1.3 Connect the watch and permission action to dashboard focus and foreground state. Use a fake location adapter and clock to verify no prompt before activation, grant and denial, settings recovery, disabled services, watch failure, stale fix recovery, and blur or background during permission checks and subscription startup. Verify a replacement watch waits for pending cleanup. Test that statistics survive ending and recreating the dashboard session and start empty in a fresh app run.

## 2. Dashboard instrument

- [x] 2.1 Register `SPD` in its existing slot and render the handoff's clipped tape, fixed pointer, trend, and statistics. Test tape movement across tick boundaries, the zero boundary, and multi-digit readings. Add localized status, permission controls, and screen reader readings in English and plain-letter Polish. Verify with `npm run i18n:check` and confirm action targets are at least 44 dp.
- [x] 2.2 Extend the Maestro runner with development-only Speed fixtures. Verify the dashboard opens before the permission action and tapping Speed after grant leaves the user on the dashboard in both waiting and live states. Assert live speed, statistics, and accuracy, and verify returning from Level resumes Speed while the other unreleased panels show Coming Soon. Check fixtures are disabled in release builds.
- [x] 2.3 Update the README's Speed entry and milestone list. Confirm they describe the shipped dashboard instrument, permission action, and session statistics consistently with the specs.

## 3. Integrated verification

- [x] 3.1 Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run i18n:check`, and `npm run test:maestro` using a fresh Android development build.
- [x] 3.2 Compare running Speed screenshots with `home.png` and `states.png` from the handoff, including live, waiting, permission, and `INOP` states. Record the `FIX` substitution and any other differences. If a running build is unavailable, record visual verification as pending.
- [x] 3.3 Verify on a physical Android phone. Check tap-to-prompt, read-only behavior after grant, denial and settings recovery, location services off and restored, stationary and moving readings without internet access, and watch suspension and resumption. Record the outcomes. Repeat on physical iOS if a device is available.

### Verification notes

- 2.2 and 3.1 — All 37 unit tests, lint, typecheck, catalog checks, and strict OpenSpec validation passed. All eight Maestro flows passed on a fresh Android 17 development build. The full run passed seven flows and timed out during Metro startup before the eighth. The remaining `speed-unavailable` flow passed on its own with a longer Metro probe timeout. Both JavaScript release exports passed with Speed fixtures disabled.
- 3.2 — Compared Android screenshots of live, waiting, permission, and `INOP` with `home.png` and `states.png`. The tape, pointer, statistics, and striped placard follow the cockpit layout, with `FIX` showing horizontal accuracy as planned. The waiting badge and permission action fit in the Polish tile. At 36 km/h, the pointer partly covers adjacent tick labels, and the long Polish `INOP` placard clips at the glass edges.
- 3.3 — On a physical Android 17 phone, verified that the OS permission prompt opens on tap, denial offers a retry, and the tile becomes read-only after granting access. After a blocked denial, the tile opened Android app settings. Restoring foreground permission while settings were open returned Speed to waiting for a fix. Turning location off from Quick Settings showed `INOP`. Turning it back on resumed acquisition without a new prompt. Android confirmed the GPS request stopped in Level details and in the background, then resumed on returning to the dashboard. After 60 seconds with Wi-Fi and cellular disabled, the GPS request was still active and Speed was waiting for a fix. The maintainer approved closing the remaining Android field check. A physical iOS device is unavailable.

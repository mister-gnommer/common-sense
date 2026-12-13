# Tasks

## 1. Location and measurements

- [ ] 1.1 Pin and install the SDK 58-compatible `expo-location` package and configure foreground access through Expo app config. Verify Expo dependency compatibility and inspect the generated Android and iOS permission configuration for when-in-use access.
- [ ] 1.2 Implement pure speed conversion, freshness, `MAX` and `AVG`, and trend logic. Add Node tests for stationary zero, unit conversion and rounding, missing accuracy, invalid and duplicate updates, future timestamps and the 10-second expiry boundary, trend direction and reset, and session statistics.
- [ ] 1.3 Connect the watch and permission action to dashboard focus and foreground state. Use a fake location adapter and clock to verify no prompt before activation, grant and denial, settings recovery, disabled services, watch failure, stale fix recovery, and blur or background during permission checks and subscription startup. Verify a replacement watch waits for pending cleanup. Test that statistics survive ending and recreating the dashboard session and start empty in a fresh app run.

## 2. Dashboard instrument

- [ ] 2.1 Register `SPD` in its existing slot and render the handoff's clipped tape, fixed pointer, trend, and statistics. Test tape movement across tick boundaries, the zero boundary, and multi-digit readings. Add localized status, permission controls, and screen reader readings in English and plain-letter Polish. Verify with `npm run i18n:check` and confirm action targets are at least 44 dp.
- [ ] 2.2 Extend the Maestro runner with development-only Speed fixtures. Verify the dashboard opens before the permission action and tapping Speed after grant leaves the user on the dashboard in both waiting and live states. Assert live speed, statistics, and accuracy, and verify returning from Level resumes Speed while the other unreleased panels show Coming Soon. Check fixtures are disabled in release builds.
- [ ] 2.3 Update the README's Speed entry and milestone list. Confirm they describe the shipped dashboard instrument, permission action, and session statistics consistently with the specs.

## 3. Integrated verification

- [ ] 3.1 Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run i18n:check`, and `npm run test:maestro` using a fresh Android development build.
- [ ] 3.2 Compare running Speed screenshots with `home.png` and `states.png` from the handoff, including live, waiting, permission, and `INOP` states. Record the `FIX` substitution and any other differences. If a running build is unavailable, record visual verification as pending.
- [ ] 3.3 Verify on physical Android and iOS devices separately. Check tap-to-prompt, read-only behavior after grant, denial and settings recovery, location services off and restored, stationary and moving readings without internet access, and watch suspension and resumption. Record the outcome for each platform and mark individual checks pending if a device or build is unavailable.

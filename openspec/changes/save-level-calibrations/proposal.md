# Proposal

## Why

Users who level against a sloped surface or a phone case need to set their own zero and reuse it later. Saving reference points on the phone lets them return to the same setup after closing the app or going offline.

## What Changes

- Replace the Level detail calibration blanking plate with the handoff's `ZERO`, `CLR`, and three memory keys. Tap a memory key to recall its value and hold it to save the active reference.
- Show the same active reference and reference-relative readings on the dashboard and detail screen. Use the dashboard handoff's calibration hint.
- Store the active reference, user zero, and memory slots on-device. Verify recall after a full app relaunch using a native Android build and a predictable motion fixture.

## Capabilities

### New Capabilities

### Modified Capabilities

- `level-instrument` — Set a custom zero, return to the default reference, and save and recall references across app launches.
- `sensor-dashboard` — Show calibration-aware Level readings and point users to the detail controls.

## Impact

- Level presentation, calibration state, cockpit controls, and English and Polish catalogs.
- Zustand and MMKV, Expo native build configuration, local development instructions, and the Android Maestro runner and flows.

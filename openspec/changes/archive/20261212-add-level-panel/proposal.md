# Proposal

## Why

Level gives users a quick way to check a surface with their phone, even offline. The dashboard and Level detail screen should look like the approved cockpit instruments in the [design handoff](../../../../docs/common-sense-design/README.md).

## What Changes

- Show live roll and pitch in degrees, two vials, and a mini scope on the dashboard. Tap the Level plate for a larger scope framed by two vials and a separate strip for roll, pitch, and overall inclination.
- Port the dashboard and detail layouts and artwork from the handoff. Use screwed-in blanking plates for unreleased instruments, a distinct waiting state for Level, and an `INOP` placard for unavailable data. Keep Level details reachable in every state.
- Compare running screenshots with the handoff previews during verification. Run the Maestro flows on Android and check real tilt on a physical phone.
- Custom zero points and saved calibrations remain in `save-level-calibrations`. Percent units and the dashboard `COF` link are separate scope.

## Capabilities

### New Capabilities

- `level-instrument` — Offline live tilt readings, gauges, and motion data states.

### Modified Capabilities

- `sensor-dashboard` — Make Level a navigable instrument, cover its accessible status, and show unreleased instruments as blanking plates.

## Impact

- Adds a Level route, motion sensor and SVG dependencies, shared cockpit surfaces, Level UI and sensor logic, English and Polish copy, and Maestro navigation flows.
- Updates the README to describe the live Level feature, the upcoming calibration controls, and how to run the Maestro flow.

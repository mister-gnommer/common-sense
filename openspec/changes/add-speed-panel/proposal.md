# Proposal

## Why

Checking current speed is one of the app's original use cases, and `SPD` is still a blanking plate. A live dashboard instrument lets users check speed at a glance, including when the phone has no internet connection and can obtain a usable location fix.

## What Changes

- Replace the `SPD` blanking plate with the [approved speed tape](../../../docs/common-sense-design/design/preview/home.html), including a boxed km/h reading, a trend arrow, session `MAX` and `AVG`, and horizontal fix accuracy in metres.
- Request foreground location permission when the user taps Speed. Show distinct states for missing permission, unavailable location, and waiting for a usable reading.
- Read location while the dashboard is focused and the app is in the foreground. Keep speed statistics in memory for the current app run.
- Keep Speed on the dashboard. Trip recording, additional speed units, and a Speed detail screen are outside this change.

## Capabilities

### New Capabilities

- `speed-instrument` — Offline live speed, trend, session statistics, and location access and availability states.

### Modified Capabilities

- `sensor-dashboard` — Ship Speed in its existing slot and expose its permission action and readings to assistive technology.

## Impact

- Adds a foreground location dependency and native permission configuration, a dashboard Speed component, English and plain-letter Polish copy, and deterministic test coverage.
- Updates the README's Speed entry and adds native and handoff verification for the instrument.

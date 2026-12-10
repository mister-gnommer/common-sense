# Proposal

## Why

Common Sense has a design handoff and a Level milestone but no runnable app. A dashboard shell that opens on a physical phone gives us a base for real instruments and a way to check the layout and translations.

## What Changes

- Set up the React Native app with Expo, Expo Router, TypeScript, Uniwind, and Lingui.
- Build a simple cockpit dashboard inspired by the handoff. Every planned instrument starts as a Coming Soon placeholder.
- Bundle English and Polish UI copy. Use plain letters for Polish diacritics as described in the README.
- Verify launch in portrait on a physical phone. Start with Expo Go and use another native run method if needed.
- Live Level behavior belongs to `add-level-panel`, and saved calibrations belong to `save-level-calibrations`.

## Capabilities

### New Capabilities

- `sensor-dashboard` — The offline landing screen that displays the planned instrument panels and their availability states.

### Modified Capabilities

## Impact

- Adds the Expo app, home route, dashboard components, theme and font assets, translation catalogs, and automated locale checks.
- Establishes a runnable base for the Level panel change.

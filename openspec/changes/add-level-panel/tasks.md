# Tasks

## 1. Motion readings

- [x] 1.1 Pin and install the SDK 58-compatible `expo-sensors` version. Verify a clean dependency install and confirm Expo reports a compatible package.
- [x] 1.2 Implement pure tilt conversion and smoothing. Add Node tests for both horizontal faces, both directions on each axis, combined tilt, both platform conventions, initial filter seeding, and invalid samples.
- [x] 1.3 Add the sensor session and connect it to screen focus and foreground state. Use the Node runner with a fake sensor and scheduler to cover missing hardware, read failure, waiting, stale data, recovery, and cleanup during an availability check or active subscription.

## 2. Level UI and navigation

- [x] 2.1 Build the dashboard `LVL` tile with two vials and a mini scope, and the detail route with its larger scope and return control. Add the Level theme tokens and load B612 Mono Bold. Use Node tests for marker direction, the 3° scope and 15° vial limits, diagonal scope movement, and numeric readings beyond the limits.
- [x] 2.2 Add Lingui copy and accessible names for statuses, measurements, and controls. Unit-test localized number formatting and run `npm run i18n:check` for complete plain-letter Polish copy.
- [x] 2.3 Add Maestro flows that assert the expected readings or status on both views during dashboard → Level details → dashboard, plus return from a direct detail link. Inspect the flow definitions and check that fixtures are off by default and in release builds. Update the README's Level description and document the Metro and Maestro commands under local development.

## 3. Integration checks

- [x] 3.1 Verify the integrated change with `npm test`, `npm run lint`, `npm run typecheck`, and `npm run i18n:check`.

## 4. Handoff fidelity

- [ ] 4.1 Port the shared plate, screw, glass, stencil, vial, and blanking treatments from the handoff HTML. Pin the SDK 58-compatible SVG dependency and verify Expo package compatibility and Android bundling.
- [ ] 4.2 Restore the compact dashboard, live Level plate, localized details hint, and blanking plates for unreleased instruments. Add the distinct waiting and striped `INOP` treatments for Level and verify that the localized strings and accessible statuses remain covered.
- [ ] 4.3 Restore the detail header, scope plate and vials, divided readout strip, and compact `REF` blanking plate. Port the mini and detail scope artwork and reduced-motion-aware sweep. Recheck marker direction, the 3° scope and 15° vial limits, and full numeric values beyond the limits.
- [ ] 4.4 Add the near-level development fixture and update the Maestro assertions for the revised UI. Verify the fixture defaults, validate the flow definitions, and rerun `npm test`, `npm run lint`, `npm run typecheck`, and `npm run i18n:check`. Use the design's device verification section for the screenshot comparison and Android run.

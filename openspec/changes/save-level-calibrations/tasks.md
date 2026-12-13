# Tasks

## 1. Native build and calibration state

- [x] 1.1 Pin SDK 58-compatible Zustand, MMKV, Nitro Modules, and development client versions. Set up native app identity and linking through Expo config and keep generated native projects out of Git. Verify a clean dependency install, Expo package compatibility, and a native Android build that can open Level and initialize MMKV.
- [x] 1.2 Implement the shared calibration store and on-device persistence. Add Node tests for defaults, zeroing over an active reference, storing and overwriting a slot, empty recall, clearing without erasure, restoring state in a new store, invalid records, and write failure.
- [x] 1.3 Derive the adjusted tilt for both views while preserving the `DEF` calculation and existing motion states and gauge limits. Test that a captured pose centers all gauges and that a different pose yields the expected signed differences and inclination.

## 2. Level controls and presentation

- [x] 2.1 Build the handoff's `REF` plate and shared reference indicator. Verify through the controls that a hold saves once without selecting, a tap recalls, and exactly one lamp lights. Verify `ZERO` cannot capture a stale reading after blur, backgrounding, or an unsupported display change and re-enables on a fresh sample.
- [x] 2.2 Show the adjusted readings and active reference on both views and use the handoff's dashboard hint. Add English and Polish controls, instructions, storage failure copy, spoken values, and memory actions. Check selected and disabled states with accessibility inspection and run `npm run i18n:check`.

## 3. Maestro and local development

- [x] 3.1 Point the Maestro runner and existing navigation, direct entry, and motion status flows at the native Android build. Update their assertions and verify that the development fixtures remain off by default and in release builds. Document the native run and Maestro commands and the Level feature in the README.
- [x] 3.2 Add a deterministic Maestro flow on a disposable Android test install. Start with empty slots, zero a nonzero pose, hold `M1` to save, and tap to activate it. Stop and relaunch without clearing storage. Assert `M1` and its saved values after launch, check `CLR` restores the nonzero readings, then recall `M1` and verify zero on both views. Run `npm run test:maestro` on the native target.

## 4. Integration verification

- [x] 4.1 Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run i18n:check`.
- [x] 4.2 Compare the running dashboard and detail screenshots with the handoff as described in the design. Record visible differences and mark the comparison pending if a running build is unavailable.
  - Compared the dashboard, detail, and motion-status screenshots from the Galaxy A55 with the handoff. The Polish instructions wrap to three lines, and the shorter usable viewport leaves less space below the memory keys. The key sizes, reference placement, and selected lamp treatment match the handoff. Simulating an unsupported wider display clipped the plate gradients until the original size was restored.

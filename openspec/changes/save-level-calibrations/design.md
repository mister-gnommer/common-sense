# Design

## Context

`useLevelReading` supplies an unadjusted, filtered tilt or a motion status to the focused Level view. `level-display.tsx` renders both views and hardcodes `DEF`. The Android Maestro runner uses Expo Go and selects deterministic readings through a development-only fixture. See the [proposal](proposal.md) and [Level spec delta](specs/level-instrument/spec.md).

## Goals / Non-Goals

Share one calibration state across navigation and restore it before the first live readout. Keep degrees as the display unit. The [previous Level proposal](../archive/20261212-add-level-panel/proposal.md) assigns percent units and `COF` to separate scope.

## Decisions

- Keep calibration under `src/level/`. Load a single record containing the active reference ID and four nullable roll/pitch pairs (`USR`, `M1`, `M2`, `M3`) into a Zustand store backed by one MMKV instance. `DEF` is an implicit `(0, 0)`. Use full precision and write a complete snapshot on calibration actions so the selected ID and its saved pair stay consistent across relaunch. Treat invalid or missing pairs as empty and fall back to `DEF` if the selection cannot be resolved. Keep live sensor values and motion status in the existing session. [React Native MMKV](https://github.com/margelo/react-native-mmkv)
- Pass an unadjusted sample to `ZERO` only when the focused view has a current live reading. After blur, backgrounding, or an unsupported display change, wait for a fresh sample before enabling capture again. Derive a single adjusted `Tilt` before formatting or rendering either view. Preserve the existing inclination calculation for `DEF`. For a custom zero, use `hypot` of the roll and pitch differences so the displayed tilt and scope radius agree and the captured pose centers all gauges. Use the existing scope and vial limits.
- Hold a memory key to copy the active offsets, including when a fresh sample is unavailable. Tap a populated key to select it. Use the same actions for touch and accessibility, and ensure a hold performs only the save. Render `—` for an empty lamp. Use the existing localized degree formatter for stored pairs and expose spoken units and selection state through Lingui.
- Build the calibration plate with shared cockpit surfaces and B612 styles. Match the Level handoff's 2:1 `ZERO`/`CLR` row, three equal memory keys, 58 px key height, dark lamp strips, and cyan active lamp. Use the handoff's dashboard hint and reuse the cyan `REF ◆` treatment on both views. Keep the keys reachable by scrolling on short displays and check their labels at larger text sizes. Keep the existing waiting and INOP treatments around the live gauges. [Level preview](../../../docs/common-sense-design/design/preview/level.html) · [Home preview](../../../docs/common-sense-design/design/preview/home.html)
- Move the app's local run instructions and Maestro runner to an SDK 58 native build that includes MMKV. Configure generated projects through Expo app config and keep the `common-sense` route scheme. Give the runner a stable Android app ID and reuse fixture selection, Metro lifecycle, and ADB forwarding. Exercise the app's real MMKV store on a disposable Android test install. [SDK 58 DevClient](https://docs.expo.dev/versions/v58.0.0/sdk/dev-client/) · [SDK 58 app config](https://docs.expo.dev/versions/v58.0.0/config/app/) · [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/)

## Risks / Trade-offs

- A save followed by a recall in one process can pass with an in-memory store. Stop the Android app process and relaunch the same install between saving and recalling, keeping app data intact. Assert the restored active slot, switch to `DEF`, then recall and assert the stored offset again.
- If a storage write fails, keep the previous reference state and surface a localized failure for the action. Validate the stored record on startup so malformed data cannot put invalid readings on either screen.

## Migration Plan

Existing installs have no calibration record and start with `DEF` and three empty slots. Regenerate and install the native build after adding the native dependencies. Apply subsequent updates to the same installed app to preserve its local store.

## Device verification

- Capture dashboard and detail screenshots with the near-level fixture and compare them with `home.png` and `level.png` at a comparable portrait size. Check the reference placement, key proportions, label and lamp styling, an empty slot, and a selected saved slot. Check Polish copy and the waiting/INOP treatment against the handoff. Record differences and mark visual verification pending if a running build is unavailable.
- On a physical phone with a bundled native build and fixtures off, zero on a stable slope, save the reference, close and relaunch offline, and recall it on the same slope. Confirm centered gauges after recall and nonzero readings after clearing. Record the platform and build used.

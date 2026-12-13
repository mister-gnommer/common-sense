# Design

## Context

`SPD` already has a dashboard slot, a localized name, and a `KM/H` stencil. `InstrumentPanel` selects the implementation for each slot. Level already uses route focus, `AppState`, and a testable sensor session to scope native readings to the active screen. See the [proposal](proposal.md) for scope.

## Goals / Non-Goals

**Goals.** Keep permission, subscription, and measurement logic outside the route. Reuse the cockpit components, Lingui catalogs, and native test runner.

**Non-goals.** Background location services, a shared provider for future instruments, and persistent Speed state.

## Decisions

- **Use the foreground location watch.** Pin `expo-location` to `58.0.24`, the version recommended by the installed Expo SDK 58.1.2 manifest. Configure the when-in-use purpose through Expo app config. Use high accuracy with no minimum travel distance so stationary zero updates can reach the app. Suppress the optional Android improved-accuracy dialog. Polling would require a separate sampling timer for each focused period. [Expo SDK 58 Location](https://docs.expo.dev/versions/v58.0.0/sdk/location/)
- **Check access again whenever the dashboard becomes active.** Query foreground permission and location services before starting the watch. The permission action requests access or opens app settings if the OS can no longer ask. Render a read-only tile once permissions are granted, including while waiting for a fix. Use explicit waiting and unavailable states for platforms or providers without a reading. Invalidate callbacks on blur, background, or a terminal watch error. If a watch is still starting when the dashboard becomes active again, let it settle and remove it before starting a replacement. Keep the location adapter and session limited to Speed because the Level session has a synchronous subscription and a different lifetime for its readings.
- **Keep only measurement state.** Retain the sample count, running sum, and maximum in an in-memory Speed module owned by the app process, so the aggregates survive dashboard remounts and watcher restarts. Take `coords.speed` and `coords.accuracy` directly from each update. Accept nonnegative finite speeds with finite, strictly increasing fix timestamps in the current watch. A fix is fresh when its age is at least zero and under 10 seconds. Expire it 10 seconds after the fix timestamp, keeping aggregates and clearing the trend baseline. A mean over accepted samples keeps `AVG` defined across gaps. Round values for display only.
- **Use one dashboard plate.** Register `SpeedPanel` for `SPD` and reuse `Plate`, `Glass`, and `Stencil` with the SVG artwork in the [home preview](../../../docs/common-sense-design/design/preview/home.html). Keep the pointer fixed and clip the moving 10 km/h labels and 5 km/h ticks to the tape. Use `FIX` with `± m` per the [handoff's accuracy guidance](../../../docs/common-sense-design/README.md#panel-inventory). Use Level's cyan waiting treatment and the [striped placard](../../../docs/common-sense-design/design/preview/states.html) for handling unavailable readings and denied permission. Put the localized enable, retry, or settings action inside the plate with a 44 dp target. This keeps the permission interaction in the same slot before and after the first grant.

## Risks / Trade-offs

- An indoor, approximate, or offline fix can take longer or lack a usable speed → Keep the waiting state until a fresh valid reading arrives. Verify a stationary and moving fix on a physical phone outdoors, with Wi-Fi and mobile data off and location services on.
- A native package or permission-string change requires a fresh native binary → Rebuild the development app before Maestro or screenshot comparison and inspect generated permissions for foreground-only use.

## Migration Plan

Ship with a new native build. No stored Speed data needs migration. A rollback restores the previous dashboard binary with the blanked Speed slot.

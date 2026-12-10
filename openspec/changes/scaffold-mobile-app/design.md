# Design

## Context

The [aviation-style design handoff](../../../docs/common-sense-design/README.md) supplies visual references for color, typography, and panel styling. Use the dashboard spec for behavior.

## Goals / Non-Goals

**Goals.** Provide a single dashboard route, set up the theme, and bundle English and Polish translations.

**Non-goals.** The Level panel change owns live readings, sensor permissions, detail navigation, and the first feature E2E flow. The calibration change owns saved zero points and persistence.

## Decisions

- **One Expo app at the repository root.** Use Expo Router for the root layout and dashboard. Keep dashboard components and instrument definitions outside the route directory so the first feature can reuse them.
- **Simple blanking plates.** Use Uniwind and standard React Native views and text for a dark cockpit-style dashboard. Keep the grid layout separate from the shared panel surface and its Coming Soon content. Define instrument codes once and keep them outside the catalogs. Detailed screws, gradients, and SVG gauges can be added when a panel needs them.
- **Portrait and dark dashboard.** Use `Common Sense` as the display name. Design the dashboard for portrait with light status-bar content. The native orientation lock, system appearance, custom icon, and splash can be set for a standalone build.
- **Bundled fonts and catalogs.** Load the local B612 fonts and compile both Lingui catalogs into the bundle. Spell Polish messages with plain letters, including accessibility labels. Check catalog sync and require a direct Polish translation for every message so an English fallback cannot hide a missing entry.
- **Locale at launch.** Use the first effective preferred locale reported by Expo Localization. Select the catalog from its language code in a pure function. Native registration for app-specific language settings can wait until the project has its own binary.
- **Physical-phone run.** Prefer Expo Go with a compatible Expo SDK and dependencies. Use another native run method if needed. A project-specific app identifier is needed when building the app's own binary, and EAS ownership is decided if the project is linked to Expo Services.

## Risks / Trade-offs

- **Small screens and larger text.** Keep all panels reachable by scrolling, and verify the layout on a physical phone in portrait.
- **Development bundle loading.** Expo Go may need Metro to open the app. Keep dashboard content and assets available locally once the bundle loads. Acceptance is opening the dashboard shell in portrait on a physical phone, using Expo Go or another native run method.

# Common Sense — design handoff

An aviation-style instrument panel for phone sensors. Dark metal plates held by four screws, readings behind recessed glass, three-letter stencil codes, and cockpit colour conventions.

Live design canvas: https://claude.ai/artifact/XsQwSK4Pw3TzFk1riqDmD6

## Contents

```
design/
  preview/   home.png  level.png  states.png   ← look at these first (2× renders)
             home.html level.html states.html  ← static, open in a browser (fonts load from ../../fonts)
  source/    Main.dc.html Level.dc.html States.dc.html ← canvas source (templated HTML, needs the canvas runtime)
theme/
  global.css ← Uniwind @theme tokens (colours, fonts, sizes, tracking, radii)
fonts/
  B612-Regular.ttf B612-Bold.ttf B612Mono-Regular.ttf B612Mono-Bold.ttf OFL.txt
```

All readings in the mockups are made-up sample values.

## Using it with Claude Code

From the repo root, prompt along the lines of:

> Read `docs/common-sense-design/README.md` and the previews in `docs/common-sense-design/design/preview/`. Follow the [project plan](../../README.md#plan) and build the shared panel components (Plate, Screw, Glass, StencilLabel, Vial, KorryButton, InopPlacard, BlankingPlate) as needed. Use the tokens in `theme/global.css`. Match the preview HTML for sizes and spacing, and port SVG elements one-to-one to react-native-svg.

## Setup

1. Copy `theme/global.css` over the project's Uniwind entry CSS (or merge the `@theme` block).
2. Copy `fonts/*.ttf` to `assets/fonts/` and register them with the expo-font config plugin in `app.json`:

```json
{
  "expo": {
    "plugins": [
      ["expo-font", { "fonts": [
        "./assets/fonts/B612-Regular.ttf",
        "./assets/fonts/B612-Bold.ttf",
        "./assets/fonts/B612Mono-Regular.ttf",
        "./assets/fonts/B612Mono-Bold.ttf"
      ] }]
    ]
  }
}
```

Font family names = file names without extension, matching the `--font-*` tokens. B612 is Airbus's open cockpit typeface (SIL OFL 1.1, licence in `fonts/OFL.txt`). The mono period is a full cell wide, so `47.2` reads slightly spaced; that is the font, not a bug.

## Visual language

| Element | Spec |
|---|---|
| Screen | `bg-panel`, 12 px padding, 10 px gaps everywhere |
| Plate | radius 10, gradient 160° `plate-hi → plate (50%) → plate-lo`; inset top highlight `rgba(255,255,255,.14)`, inset bottom `rgba(0,0,0,.55)`, drop shadow `0 2 5 rgba(0,0,0,.7)`. Padding 16/18 (big), 11/18 (small) |
| Screw | 9 px circle, 6 px from each plate corner; radial gradient `screw-hi → screw → screw-lo` (highlight at 35%/30%); 1.4 px slot `#1b1e20`. **Each screw gets a different fixed rotation**, so they look hand-tightened |
| Stencil label | `font-sans-bold`, 11 px, tracking 2.2 px, `text-stencil`. Unit on the right: `font-mono` 9 px, `text-stencil-dim` |
| Glass | `bg-glass`, radius 6, inset shadow `0 2 7 rgba(0,0,0,.95)` + 1 px inset `rgba(255,255,255,.06)` |
| Vial | `bg-vial`, 1 px `vial-edge`, two centre marks; bubble = reading colour at 85% with 8 px glow |
| Header button | 44 px tall, radius 8, gradient `button-hi → button-lo` |
| Korry key | 58 px tall, radius 6, gradient `key-hi → key-lo`; legend 13 px bold on top, 18 px lamp strip below. Lit lamp: `rgba(79,209,232,.16)` background, `reference` text, 6 px glow. Unlit: `lamp-off-bg` / `lamp-off` |

### Colour semantics

- **reading** (green): the live primary value of each instrument.
- **reference** (cyan): zero/reference marks, selected or stored values, standby states.
- **caution** (amber): peak-hold needle, caution zones, the COF button.
- **warning** (red): over-limit zones. Also usable as a night-mode reading colour (canvas tweak).
- **trend** (magenta): trend vectors (speed tape arrow).
- **stencil** (off-white): labels and secondary numbers.

## Home screen (390 × 844 reference)

```
[ COMMON SENSE / SENSOR PANEL · v0.1 ]          [ COF ]   44 px
[ LVL  — wide, 196 px, tappable → LVL screen          ]
[ SPD  big           ][ ACC  big           ]  row = 1fr
[ LGT  small         ][ GRV  big           ]
[ BAR  small         ][                    ]
[ MAG  small         ][ TMP  big           ]
[ NFC  small         ][                    ]
            OFFLINE · AD-FREE · OPEN SOURCE          20 px
```

Two equal columns. Big panels stack the label row above the glass; small panels put the label and unit in a 32 px column left of the glass. The three panel rows share the remaining height equally. On taller phones they grow; keep the LVL plate fixed.

COF links to https://buymeacoffee.com/mister.gnommer.

## Panel inventory

| Code | Instrument | Data source | Display | Notes |
|---|---|---|---|---|
| LVL | Level | `expo-sensors` DeviceMotion `rotation` (or Accelerometer → roll/pitch) | ROLL/PTCH readouts, REF tag, horizontal + vertical vial, mini scope with sweep | Tap → LVL screen |
| SPD | Speed | `expo-location` `watchPositionAsync`, `coords.speed` (m/s × 3.6) | Vertical speed tape with boxed pointer, magenta trend arrow, MAX/AVG (session) | **Satellite count is not exposed by expo-location**: replace "GNSS 9 SAT" with fix accuracy (`± m`) |
| ACC | Acceleration | DeviceMotion `acceleration` magnitude (gravity removed) / 9.81 | g-meter dial 0–4 g, green needle, amber peak-hold needle, amber 3–4 g zone, digital value | Peak resets on tap or long-press (your call) |
| LGT | Light | `expo-sensors` LightSensor (lx) | Value + 4-step bar | **Android only**: show INOP on iOS |
| BAR | Barometer | `expo-sensors` Barometer (hPa) | Value; shown INOP in the mockup on purpose | Many phones lack it |
| MAG | Magnetic | `expo-sensors` Magnetometer (µT magnitude); heading from `expo-location` `watchHeadingAsync` | Value + cyan HDG | |
| NFC | NFC | `react-native-nfc-manager` (needs a dev build + its config plugin) | STBY badge + "HOLD TAG"; on read, show tag type/ID | Not in Expo Go |
| GRV | Gravity | DeviceMotion `accelerationIncludingGravity − acceleration` | Magnitude (m/s²) + X/Y/Z centre-zero bars | |
| TMP | Temperature | No Expo API. Android battery temp via a small native module (`BatteryManager.EXTRA_TEMPERATURE`) | Vertical bar 0–60 °C, amber 45–50, red 50+, pointer, SRC/CAUT | **iOS has no API**: INOP |

Check `isAvailableAsync()` on every sensor before subscribing; it decides LIVE vs INOP.

## Panel states (see states.png)

| State | When | Look |
|---|---|---|
| LIVE | Sensor available and reporting | Normal glass and readout |
| INOP | `isAvailableAsync()` false, or the platform has no API | Glass gets 135° stripes `#0a0c0d / #15191b` (6 px), with a paper placard rotated −4°: `placard` bg, `placard-ink` "INOP" bold + "NO SENSOR" mono |
| SOON | Feature not shipped (flag) | No glass: a raised blanking plate (`#2a2f33 → #1f2326`) with two extra screws, "NOT INSTALLED" in `stencil-dim`, "SOON" in `caution` |

In the initial scaffold, every panel shows SOON. Level is the first panel to go live. Consider a fourth state, NO PERM (location denied), using the INOP placard with "NO PERMISSION".

## LVL screen (level.png)

Header: `‹ HOM` (back), title `LVL`, unit toggle `° DEG` ⇄ `% PCT` (percent = tan(angle) × 100).

1. **SCOPE plate**: 280 px scope + 18 px vertical vial, then a 280 px horizontal vial. Rings at 1°, 2° and 3° (40 px per degree), 15° ticks, a cyan reference cross at centre, and a green blip at `(140 + roll·40, 140 − pitch·40)`, clamped at 3.1°. A sweep wedge rotates once every 4 s. The label row shows `REF ◆ <ref>` in cyan.
2. **Readout strip**: ROLL, PTCH (reading colour), TILT = √(roll² + pitch²) in stencil.
3. **REF plate** with korry keys:
   - `ZERO` (lamp SET): stores the current attitude as reference `USR`.
   - `CLR` (lamp DEF): back to the sensor's raw zero (`DEF`).
   - `M1` `M2` `M3`: tap to recall, long-press to store the current reference. The lamp shows the stored roll/pitch and lights cyan when that slot is active.
   - Displayed angle = raw − reference. Exactly one lamp is lit at a time.

Persist `{ ref, usr, m1, m2, m3, unit }` with Zustand + MMKV.

## Porting notes (React Native)

- **SVG**: scope, speed tape, g-meter and TMP bar are plain SVG in the previews; port element-for-element to `react-native-svg`. Geometry is already computed in the source files.
- **Gradients**: plates, keys and screws use linear/radial gradients. Use `expo-linear-gradient`, or `<Svg>` with `LinearGradient`/`RadialGradient` for the screws.
- **Inset shadows**: RN ≥ 0.76 (New Architecture) supports `boxShadow`, including `inset`. On older setups, fake the glass recess with a 1–2 px darker top border.
- **Sweep animation**: Reanimated `withRepeat(withTiming(360, { duration: 4000, easing: linear }), -1)` on the wedge group's rotation. Turn it off when reduce motion is on (Reanimated `useReducedMotion`).
- **Readout jitter**: low-pass sensor data (e.g. α ≈ 0.15) and round at display precision, or the digits will flicker.
- **Accessibility**: every gauge gets an `accessibilityLabel` with its value ("Speed 47 kilometres per hour"). Touch targets ≥ 44 px. Korry keys are real buttons with `accessibilityState={{ selected }}`.
- **Night mode** (optional): swap `--color-reading` to `--color-warning` red via a Uniwind theme variant.

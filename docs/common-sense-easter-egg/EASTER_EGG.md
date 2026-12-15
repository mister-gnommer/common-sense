# Common Sense: easter egg "under the panel"

Add-on spec. **It assumes the base design is already implemented**: Uniwind theme tokens (`global.css`), B612 fonts, the shared panel components (`Plate`, `Screw`, `Glass`, `StencilLabel`, `KorryButton`), the home screen, and the LVL screen's filtered roll reading. Reuse those; do not duplicate them.

In a real cockpit, the space under the instrument panel is the footwell with the rudder pedals. A forceful swipe lifts the whole home panel and shows the pilot's feet: cheap sneakers, one lace untied, stepping on the pedals.

## Contents

```
preview/   egg-peek.png  egg-footwell.png   ← 2× renders, look first
           egg-peek.html egg-footwell.html  ← static; footwell is animated (fonts from Google Fonts, needs internet)
source/    Peek.dc.html  Footwell.dc.html   ← canvas source with all geometry (templated HTML)
```

## Prompt for Agent

> Read docs/easter-egg/EASTER_EGG.md and the previews. Implement the under-panel easter egg on the home screen, reusing the existing theme tokens and the Plate, Screw and KorryButton components. Port the SVG in source/*.dc.html one-to-one to react-native-svg. Animate with Reanimated, and drive the gesture with react-native-gesture-handler. Add expo-haptics if it is missing.

Suggested structure:

```
features/easter-egg/
  useLiftGesture.ts   pan gesture, threshold logic, panelY shared value
  UnderPanel.tsx      layer behind the home screen; switches Peek ↔ Footwell
  PeekLayer.tsx       back of panel: cables, rivets, placard
  Footwell.tsx        scene composition + LACE annunciator + HOM key
  Leg.tsx             <Leg variant="untied" | "tied" pressed={sharedValue} />
  Pedal.tsx           <Pedal side="L" | "R" pressed={sharedValue} />
```

## Gesture

1. **Start zone:** the home footer strip ("OFFLINE · AD-FREE · OPEN SOURCE"). The bottom screen edge belongs to the OS home gesture on iOS and gesture-nav Android, so never rely on an edge swipe. Optional: require a ~300 ms press-and-hold on the footer before the drag arms ("use the force"); this also prevents accidental triggers.
2. **Drag:** the whole home screen translates up with rubber-band resistance, e.g. `offset = d * 0.55 / (1 + d / 400)`. The Peek layer shows underneath.
3. **Release below threshold:** spring back (`withSpring`, stiff, slightly underdamped). Nothing else happens.
4. **Past threshold** (raw drag > ~50% of screen height, or upward velocity > ~1500 px/s after > 25% travel): `Haptics.impactAsync(Heavy)`. The panel animates off the top, and UnderPanel switches to Footwell.
5. **Close:** the HOM key, a swipe down or Android back. The panel springs back down with a light haptic.

Layering: the home screen is a single `Animated.View` (`translateY = panelY`) above the absolutely positioned `UnderPanel`. While the egg is open, pause the home sensor subscriptions except roll.

## Peek layer (egg-peek.png)

- Background: vertical gradient `#050606 → #0b0d0e (70%) → #121517`.
- While lifted, the home panel gets a 6 px lip `#0c0e0f` plus a shadow `0 18 26 rgba(0,0,0,.9)`. A 30 px gradient `rgba(0,0,0,.85) → transparent` sits under its bottom edge.
- Cable bundles crossing the width: grey `#4f5458` 12 px (with a 2 px `#7a8085` highlight at 50%), tan `#6b5838` 8 px, red `#8f2a24` 4 px. Add dark `#16191b` ties at ~80 px intervals.
- A row of rivets (r 3, `#33383c`, every 28 px) along the bottom.
- Placard, centred near the bottom and rotated −1.5°, on a `#1f2326` plate: "ACCESS PANEL 12A" (mono 9 px, stencil-dim) above "DO NOT OPEN" (bold 13 px, `warning`).

Exact paths: `source/Peek.dc.html`, the SVG with `top: 634px`.

## Footwell scene (egg-footwell.png)

| Part | Spec |
|---|---|
| Background | radial `#1a1e20 → #08090a (75%)`; behind the legs, the same three cable bundles, dimmer |
| Top lip | Plate 64 px, square top corners, bottom screws only. "FWD FOOTWELL" (label) / "PANEL 12A · OPEN" (unit). The right side has the amber **LACE** annunciator: caution text and 1 px border on `rgba(255,176,32,.16)`, with a glow, blinking 1.2 s stepped (100% ↔ 30%) |
| Legs | Front view, from under the lip, centred at x 125 and 265 (390 wide). Jeans `#34507d`, knee highlight `#4a6a9c` at 45%, crease `#2b446b`, dashed stitching `#c9a24a` at 70%; rolled cuff `#4d6fa3`; socks `#e6e1d6` with a `#9aa0a5` band |
| Sneakers | Canvas upper `#d6d0c2` (stroke `#8f897b`), tongue `#c8c1b2`, toe cap `#ece8de`, sole `#efebe2` with a red stripe `#c0392b`, scuff ellipses at 35% |
| Left shoe | **Untied**: two lace strands `#f6f3ec` with `#9aa0a5` aglets. Each swings from its eyelet (pivots 56,458 and 84,458 in leg space): rotate +10° ↔ −16°, 0.8 s and 1.1 s, alternating, so they never sync |
| Right shoe | Tied bow, plus a yellow `#ffd23f` price sticker "9.99" (mono bold 8, `#1a1a1a`), rotated 10° |
| Pedals | Plate 140 × 120 with 4 screws, tread grooves `#1d2124`/`#3a4045` (4/3 px), "RUD L" / "RUD R" stencil. Metal arm 18 px wide (gradient `#2a2e31 → #5a6166 → #2a2e31`) down to a 28 px ball pivot at the floor line |
| Floor | Starts 640 px from the top; diamond plate (two 45° hatchings `#2b3034` on `#1f2326`) with a top highlight. Painted **NO STEP** box (2 px border, bold 14 px, stencil at 80–85%), with a dusty sneaker print over it (`#c9ccc8` at 40%). Caption "TILT PHONE ▸ RUDDER" |
| Keys | A Plate at the bottom. Ship only **HOM** (lamp "CLOSE"). The prototype's AUTO / RUD L / RUD R keys just simulate tilt |

Keep the scene colours as local constants in `features/easter-egg`; they don't belong in the global theme.

### Motion

- **Press pose:** leg `translateY(−18) scale(.94)` (origin 50% 80%); pedal `translateY(−14) scale(.92)` (origin bottom centre).
- **Idle loop** (phone near level): 1.6 s ease-in-out per foot, feet half a cycle apart (`withRepeat` + `withDelay`).
- **Tilt drives it:** read the filtered roll from the existing LVL logic. Map `bias = clamp(roll / 6°, −1, 1)`, and interpolate each foot's `pressed` from its loop value toward a hold (left for negative, right for positive). At `|bias| = 1`, that foot holds down and the other rests.
- **Reduce motion** (`useReducedMotion`): no loop, no lace swing and no blink. Static pose, LACE lit steadily.

### Porting the legs

Each leg is one SVG (`viewBox 0 0 140 620`, drawn 40 px above the scene top so translation never shows its end). Port `<svg>` from `source/Footwell.dc.html` to `<Leg>`. The untied lace strands are two `G`s with Reanimated rotation around the eyelet origins above. The tied variant adds the bow and the price sticker, and has no strands.

## Accessibility

- The egg is decorative and never required for any function.
- Give the Footwell container `accessibilityLabel="Footwell easter egg"` and hide the shapes from screen readers.
- HOM is a real button, ≥ 44 px.
- Android back closes the egg.

## Done when

- [ ] A short or slow drag from the footer shows Peek and springs back
- [ ] A forceful drag or flick gives a heavy haptic, the panel leaves and Footwell shows
- [ ] Feet alternate when level; tilting holds the matching foot down
- [ ] Laces swing out of sync; LACE blinks
- [ ] HOM, swipe down and Android back all close it
- [ ] Reduce motion shows the static pose
- [ ] No edge-swipe conflicts with the system home gesture on iOS or Android

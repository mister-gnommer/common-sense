# Spec Delta

## MODIFIED Requirements

### Requirement: Live Level dashboard panel

The dashboard's `LVL` panel SHALL show live roll and pitch readings, a horizontal vial for roll, a vertical vial for pitch, a mini scope, and `REF ◆` with the active reference when current motion data is available. The readouts and gauges SHALL reflect the same reference as the Level detail screen. The panel SHALL announce the active reference with its accessible live readings.

#### Scenario: Read a tilted surface from the dashboard

- **GIVEN** the phone is held on a tilted surface and Level has a valid reading
- **WHEN** the user looks at the dashboard
- **THEN** the Level panel shows roll and pitch in degrees and all three gauges reflect the same reading

#### Scenario: Return after recalling a calibration

- **GIVEN** the user has recalled `M2` on the detail screen
- **WHEN** the user returns to the dashboard and fresh motion data arrives
- **THEN** the Level panel shows and announces `M2` as the active reference
- **AND** its roll, pitch, and gauges use the recalled reference

### Requirement: Level detail entry point

The dashboard's `LVL` plate SHALL show a localized calibration hint above its glass and open the Level detail screen when activated anywhere on the plate in any motion data state.

Transitions between the dashboard and Level details SHALL use the dark cockpit background throughout.

#### Scenario: Show the details hint in the active language

- **WHEN** the dashboard opens in English or Polish
- **THEN** the `LVL` plate shows `TAP ▸ ZERO · MEM` in English and `DOTKNIJ ▸ ZERO · PAM` in Polish

#### Scenario: Open and return from live Level

- **GIVEN** the Level panel shows a live reading
- **WHEN** the user activates the `LVL` panel
- **THEN** the Level detail screen opens
- **AND** the detail screen's return control takes the user back to the dashboard

#### Scenario: Open Level without motion data

- **GIVEN** the Level panel is waiting for data or shows unavailable
- **WHEN** the user activates the `LVL` panel
- **THEN** the Level detail screen opens

#### Scenario: Keep the cockpit background during navigation

- **GIVEN** the dashboard is open
- **WHEN** the user opens Level details and returns with `HOM` or the system Back control
- **THEN** the background behind the moving screens stays dark during both transitions

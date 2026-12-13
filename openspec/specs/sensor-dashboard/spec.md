# sensor-dashboard Specification

## Purpose

Give users an offline home screen where they can see the available and planned phone instruments at a glance.

## Requirements

### Requirement: Offline dashboard

The app SHALL open to the sensor dashboard and render it without fetching remote content.

#### Scenario: Open the dashboard without internet access

- **GIVEN** the app bundle is available and the phone has no internet access
- **WHEN** the user opens the app
- **THEN** the dashboard is visible and usable without a connection

### Requirement: Instrument layout

The dashboard SHALL show Level, Speed, Acceleration, Light, Barometer, Magnetic, NFC, Gravity, and Temperature. In portrait, Level SHALL occupy a full-width row above the other eight instruments in two columns.

#### Scenario: Open the dashboard in portrait

- **WHEN** the dashboard opens in portrait
- **THEN** the full-width Level panel appears above the other eight panels in two columns

### Requirement: Unreleased instruments

An instrument whose functionality has yet to ship SHALL appear in the Coming Soon state using the handoff's screwed-in blanking plate.

#### Scenario: Open the dashboard with an unreleased instrument

- **GIVEN** an instrument has yet to ship
- **WHEN** the dashboard opens
- **THEN** its panel shows the Coming Soon state without measured values or a permission prompt for that instrument

### Requirement: Dashboard language

On launch, the dashboard SHALL use Polish without diacritics if the first preferred locale reported to the app has language code `pl`, and English otherwise. If the platform supplies an app-specific locale override, the app SHALL use the effective preference reported for that app.

#### Scenario: Polish is the first preferred language

- **GIVEN** the first preferred locale reported to the app is `pl-PL`
- **WHEN** the user launches the app
- **THEN** the dashboard shows Polish text without diacritics

#### Scenario: Polish appears after an unsupported language

- **GIVEN** the reported locales begin with `de-DE` followed by `pl-PL`
- **WHEN** the user launches the app
- **THEN** the dashboard shows English text

#### Scenario: Platform supplies an app-specific Polish locale

- **GIVEN** the platform reports Polish as the app's first preferred locale through a per-app override
- **WHEN** the user launches the app
- **THEN** the dashboard shows Polish text

### Requirement: Stable instrument codes

Instrument codes SHALL stay identical across supported languages.

#### Scenario: Compare the dashboard in English and Polish

- **WHEN** the dashboard is opened once in English and once in Polish
- **THEN** both versions show the same nine codes `LVL`, `SPD`, `ACC`, `LGT`, `BAR`, `MAG`, `NFC`, `GRV`, and `TMP`

### Requirement: Accessible instrument status

Each panel SHALL expose its instrument name and current status as an accessibility label in the selected language. The `LVL` panel SHALL expose a button role.

#### Scenario: Focus an unreleased instrument with a screen reader

- **GIVEN** Speed is still unreleased
- **WHEN** the user focuses its panel with a screen reader
- **THEN** the label gives both the instrument name and its Coming Soon status

#### Scenario: Focus Level with a screen reader

- **WHEN** the user focuses the `LVL` panel with a screen reader
- **THEN** it is announced as a button with the localized Level name and its current status
- **AND** live roll and pitch are accessible with their units whenever readings are available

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

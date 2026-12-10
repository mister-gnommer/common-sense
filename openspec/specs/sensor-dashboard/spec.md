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

An instrument whose functionality has yet to ship SHALL appear in the Coming Soon state.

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

Each panel SHALL expose its instrument name and current status as an accessibility label in the selected language.

#### Scenario: Focus an unreleased instrument with a screen reader

- **GIVEN** Level is still unreleased
- **WHEN** the user focuses its panel with a screen reader
- **THEN** the label gives both the instrument name and its Coming Soon status, such as `Level, coming soon` in English or `Poziomica, wkrotce` in Polish

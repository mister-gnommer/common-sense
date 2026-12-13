# Spec Delta

## ADDED Requirements

### Requirement: Speed dashboard panel

The dashboard SHALL show the Speed instrument in the left slot beside `ACC`, immediately below Level. The plate SHALL retain the `SPD` and `KM/H` stencil labels and contain the Speed permission control whenever it is available.

#### Scenario: Open the dashboard with Speed available

- **GIVEN** Speed has permission and a valid current reading
- **WHEN** the user looks at the dashboard
- **THEN** the live `SPD` tape occupies its dashboard slot beside the `ACC` blanking plate

## MODIFIED Requirements

### Requirement: Accessible instrument status

Each panel SHALL expose its instrument name and current status as an accessibility label in the selected language. The `LVL` panel SHALL expose a button role. When `SPD` offers a permission action, it SHALL expose an accessible button that describes the action. Its live speed, statistics, and fix accuracy when available SHALL be accessible with units.

#### Scenario: Focus an unreleased instrument with a screen reader

- **GIVEN** Acceleration is still unreleased
- **WHEN** the user focuses its panel with a screen reader
- **THEN** the label gives both the instrument name and its Coming Soon status

#### Scenario: Focus Level with a screen reader

- **WHEN** the user focuses the `LVL` panel with a screen reader
- **THEN** it is announced as a button with the localized Level name and its current status
- **AND** live roll and pitch are accessible with their units whenever readings are available

#### Scenario: Focus Speed before granting permission

- **GIVEN** the system can request foreground location permission
- **WHEN** the user focuses the Speed permission action with a screen reader
- **THEN** it is announced as a button to allow location access for Speed in the selected language

#### Scenario: Focus live Speed with a screen reader

- **GIVEN** Speed has a live reading
- **WHEN** the user focuses `SPD` with a screen reader
- **THEN** Speed's localized name and live status, the current, maximum, and average speeds in km/h, and any horizontal fix accuracy in metres are accessible in the selected language

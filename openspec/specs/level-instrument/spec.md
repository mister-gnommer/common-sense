# level-instrument Specification

## Purpose

Let users check whether a surface is level by resting their phone on it and reading its tilt offline.

## Requirements

### Requirement: Portrait Level orientation

The dashboard and Level detail screen SHALL request portrait orientation on native phones so the readings follow the edges shown on screen. On Android, Level SHALL show readings only on portrait displays narrower than 600 dp.

#### Scenario: Rotate the phone with auto-rotate enabled

- **GIVEN** a native phone with a display that honors the portrait lock has auto-rotate enabled and shows the dashboard or Level details
- **WHEN** the user turns the phone sideways
- **THEN** the screen remains in portrait

#### Scenario: Switch to an unsupported Android display

- **GIVEN** Level shows live readings on a supported Android phone display
- **WHEN** the display changes to landscape or a portrait display at least 600 dp wide
- **THEN** Level shows a localized unavailable reason in place of the readings and markers
- **AND** fresh readings resume when the user returns to a supported display

### Requirement: Live tilt relative to horizontal

Level SHALL show signed roll and pitch in degrees on the dashboard and detail screen when current motion data is available. Both views SHALL show a roll vial, a pitch vial, and a two-axis scope. The detail screen SHALL show overall inclination alongside roll and pitch in a separate readout strip.

#### Scenario: Check a horizontal surface

- **GIVEN** the phone rests screen-up on a horizontal surface
- **WHEN** Level receives valid readings
- **THEN** roll, pitch, and overall inclination are near zero and the gauge markers are near their centers

#### Scenario: Check a horizontal surface screen-down

- **GIVEN** the phone rests screen-down on a horizontal surface
- **WHEN** Level receives valid readings
- **THEN** roll, pitch, and overall inclination are near zero

#### Scenario: Raise one edge at a time

- **GIVEN** the phone starts screen-up on a horizontal surface
- **WHEN** the user raises and holds the right edge, then returns the phone to horizontal and raises and holds the top edge
- **THEN** roll increases with the right edge and pitch increases with the top edge
- **AND** the overall inclination rises in each pose

#### Scenario: Check a surface offline

- **GIVEN** the app bundle is loaded and the phone has no internet connection
- **WHEN** the user opens Level and changes the phone's tilt
- **THEN** the live readings and gauge update without a connection

### Requirement: Gauge movement and travel

Scope dots SHALL move toward the raised edge and reach the rim at 3° of overall inclination. The horizontal vial SHALL track roll and the vertical vial SHALL track pitch, with each bubble moving toward the raised edge and reaching full travel at 15° on its axis. Numeric readings SHALL continue to show the measured angles beyond the gauge limits.

#### Scenario: Tilt past the scope limit

- **GIVEN** the phone is held at 6° roll and 0° pitch
- **WHEN** Level receives the reading
- **THEN** both scope dots are at the right rim and the horizontal bubble is between center and its right limit
- **AND** the vertical bubble remains centered and roll reads +6.0° in English

#### Scenario: Tilt past a vial limit

- **GIVEN** the phone is held at 0° roll and 18° pitch
- **WHEN** Level receives the reading
- **THEN** both scope dots are at the top rim and the vertical bubble is at its upper limit
- **AND** the horizontal bubble remains centered and pitch reads +18.0° in English

### Requirement: Level detail instrument layout

The detail screen SHALL show `‹ HOM`, a centered `LVL` title, and a fixed `° DEG` indicator. Its `SCOPE` plate SHALL show `REF ◆ DEF`, a scope with 1°, 2°, and 3° markings, the pitch vial to the right, and the roll vial below the scope. The lower `REF` plate SHALL show calibration as coming soon.

#### Scenario: Open Level with a valid reading

- **GIVEN** Level has a valid reading
- **WHEN** the user opens the detail screen
- **THEN** the scope and both vials show the reading and the `ROLL`, `PTCH`, and `TILT` values appear below them
- **AND** the `REF` plate shows the coming-soon state with a blanking plate

### Requirement: Scope sweep and reduced motion

The live scopes SHALL show a decorative sweep that rotates once every four seconds while visible. The sweep SHALL stay static when the system's Reduce Motion setting is enabled.

#### Scenario: View either live scope with Reduce Motion enabled

- **GIVEN** Reduce Motion is enabled and Level has a valid reading
- **WHEN** the user views either live scope and changes the phone's tilt
- **THEN** the sweep stays static and the reading and live marker follow the tilt

### Requirement: Degree reading format

Level SHALL show degree readings to one decimal place with a dot in English and a comma in Polish. Positive roll and pitch SHALL show `+`, negative roll and pitch SHALL show `−`, and overall inclination and values rounded to zero SHALL be unsigned.

#### Scenario: Compare equivalent readings in English and Polish

- **GIVEN** a roll of 1.2°, a pitch of −2.3°, and an inclination that rounds to 2.6°
- **WHEN** the user compares the readouts in English and Polish
- **THEN** the English readings are `+1.2°`, `−2.3°`, and `2.6°`
- **AND** the Polish readings are `+1,2°`, `−2,3°`, and `2,6°`

#### Scenario: Round a small negative angle to zero

- **GIVEN** a roll of −0.01°
- **WHEN** Level displays it in English
- **THEN** the readout is `0.0°`

### Requirement: Motion data status

Level SHALL show a distinct waiting status before its first valid reading and an `INOP` placard on striped glass with a localized reason when motion data is unavailable. It SHALL show neither a numeric reading nor a live gauge marker in either state.

#### Scenario: Wait for the first valid reading

- **GIVEN** the Level view has started checking for motion data
- **WHEN** no valid reading has arrived and the check is still in progress
- **THEN** the view shows a waiting status
- **AND** the first valid reading replaces it with live values

#### Scenario: Motion data cannot be read

- **WHEN** the device lacks a supported sensor, the sensor read fails, or Level cannot obtain fresh valid readings
- **THEN** the dashboard and detail screen show an unavailable status

#### Scenario: Readings resume after an interruption

- **GIVEN** a temporary interruption caused Level to show unavailable
- **WHEN** valid readings resume
- **THEN** the visible Level view shows the new reading

### Requirement: Accessible Level details

The Level detail screen SHALL show the stable `LVL` code, use the same language as the dashboard, expose the current readings or motion status to screen readers, and provide an accessible control to return to the dashboard.

#### Scenario: Use Level details in Polish

- **GIVEN** the dashboard is in Polish
- **WHEN** the user opens Level details and uses a screen reader
- **THEN** labels, values with their units, and any status are accessible in Polish without diacritics
- **AND** the return control takes the user to the dashboard

#### Scenario: Return after opening Level directly

- **GIVEN** the Level detail screen opens without a previous screen in the navigation stack
- **WHEN** the user activates the return control
- **THEN** the dashboard opens

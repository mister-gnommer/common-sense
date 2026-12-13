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

Level SHALL show signed roll and pitch in degrees relative to the active reference on the dashboard and detail screen when current motion data is available. `DEF` SHALL use the sensor's horizontal zero. Both views SHALL show a roll vial, a pitch vial, and a two-axis scope. The detail screen SHALL show overall inclination alongside roll and pitch in a separate readout strip.

#### Scenario: Check a horizontal surface

- **GIVEN** `DEF` is active and the phone rests screen-up on a horizontal surface
- **WHEN** Level receives valid readings
- **THEN** roll, pitch, and overall inclination are near zero and the gauge markers are near their centers

#### Scenario: Check a horizontal surface screen-down

- **GIVEN** `DEF` is active and the phone rests screen-down on a horizontal surface
- **WHEN** Level receives valid readings
- **THEN** roll, pitch, and overall inclination are near zero

#### Scenario: Raise one edge at a time

- **GIVEN** `DEF` is active and the phone starts screen-up on a horizontal surface
- **WHEN** the user raises and holds the right edge, then returns the phone to horizontal and raises and holds the top edge
- **THEN** roll increases with the right edge and pitch increases with the top edge
- **AND** the overall inclination rises in each pose

#### Scenario: Check a surface offline

- **GIVEN** the app bundle is loaded and the phone has no internet connection
- **WHEN** the user opens Level and changes the phone's tilt
- **THEN** the live readings and gauge update without a connection

### Requirement: Gauge movement and travel

Scope dots SHALL move in the direction of the displayed roll and pitch and reach the rim at 3° of overall inclination. The horizontal vial SHALL track roll and the vertical vial SHALL track pitch, with each bubble moving toward the positive edge for a positive value and reaching full travel at 15° on its axis. Numeric readings SHALL continue to show the measured angles beyond the gauge limits.

#### Scenario: Tilt past the scope limit

- **GIVEN** `DEF` is active and the phone is held at 6° roll and 0° pitch
- **WHEN** Level receives the reading
- **THEN** both scope dots are at the right rim and the horizontal bubble is between center and its right limit
- **AND** the vertical bubble remains centered and roll reads +6.0° in English

#### Scenario: Tilt past a vial limit

- **GIVEN** `DEF` is active and the phone is held at 0° roll and 18° pitch
- **WHEN** Level receives the reading
- **THEN** both scope dots are at the top rim and the vertical bubble is at its upper limit
- **AND** the horizontal bubble remains centered and pitch reads +18.0° in English

### Requirement: Level detail instrument layout

The detail screen SHALL show `‹ HOM`, a centered `LVL` title, and a fixed `° DEG` indicator. Its `SCOPE` plate SHALL show `REF ◆` with the active reference, a scope with 1°, 2°, and 3° markings, the pitch vial to the right, and the roll vial below the scope. The lower `REF` plate SHALL show `ZERO` and `CLR` above `M1`, `M2`, and `M3`, exactly one lit key for the active reference, and instructions for recall and saving.

#### Scenario: Open Level with a valid reading

- **GIVEN** Level has a valid reading and `DEF` is active
- **WHEN** the user opens the detail screen
- **THEN** the scope and both vials show the reading and the `ROLL`, `PTCH`, and `TILT` values appear below them
- **AND** the scope plate shows `REF ◆ DEF` and only the `CLR` lamp is lit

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

Level SHALL show a distinct waiting status before its first valid reading and an `INOP` placard on striped glass with a localized reason when motion data is unavailable. It SHALL show neither a live numeric reading nor a live gauge marker in either state.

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

### Requirement: Set and clear a custom Level zero

`ZERO` SHALL capture the current unadjusted roll and pitch as `USR` and activate it. `ZERO` SHALL be disabled without a current valid reading. `CLR` SHALL activate `DEF` without erasing any stored reference.

#### Scenario: Zero again while a custom reference is active

- **GIVEN** a memory slot is active and the phone has a current reading on a different surface
- **WHEN** the user presses `ZERO`
- **THEN** `REF ◆ USR` appears and the `SET` lamp is the only one lit
- **AND** roll, pitch, and inclination read zero and the markers center at the captured pose

#### Scenario: Return to default while motion data is unavailable

- **GIVEN** a custom reference is active and Level is waiting for data or shows `INOP`
- **WHEN** the user tries `ZERO` and then presses `CLR`
- **THEN** `ZERO` leaves the reference unchanged and `CLR` activates `DEF`
- **AND** fresh readings resume relative to the default zero once motion data returns

### Requirement: Read tilt from a custom reference

With `USR` or a memory slot active, Level SHALL subtract the reference's roll and pitch from the current unadjusted readings. Overall inclination SHALL be the magnitude of the two differences. Both views SHALL use the same adjusted angles for readouts and gauge movement.

#### Scenario: Move away from a custom zero

- **GIVEN** the active reference is +4° roll and −2° pitch
- **WHEN** Level receives +7° roll and +2° pitch before adjustment
- **THEN** both views show +3.0° roll and +4.0° pitch in English
- **AND** the detail screen shows 5.0° inclination, both scope dots reach the upper-right rim, and the vials follow the adjusted axes

### Requirement: Save and recall three Level references

Holding `M1`, `M2`, or `M3` SHALL copy the active reference into that slot, replacing its prior value and keeping the active selection. Tapping a populated slot SHALL activate it. Tapping an empty slot SHALL leave the selection unchanged. Each lamp SHALL show the stored roll and pitch in localized degrees or an empty marker.

#### Scenario: Save while the phone has moved

- **GIVEN** `USR` is active and the user has moved the phone away from the zeroed pose
- **WHEN** the user holds `M2`
- **THEN** `M2` holds the zeroed pose and `USR` stays active
- **AND** tapping `M2` activates it and lights only its lamp

#### Scenario: Recall a stored slot without live motion

- **GIVEN** `M1` is empty, `M3` contains a saved reference, and Level shows `INOP`
- **WHEN** the user taps `M1` and then taps `M3`
- **THEN** the empty slot leaves the selection unchanged and `M3` becomes active
- **AND** the unavailable status remains until fresh readings arrive

### Requirement: Keep Level references across app launches

Level SHALL store the user zero, memory slots, and active selection on-device and restore them after a full app relaunch. Without stored calibration data, Level SHALL open with `DEF` active and empty memory slots. Setting, saving, and recalling references SHALL work offline.

#### Scenario: Recall a saved reference after an offline relaunch

- **GIVEN** the user has saved a nonzero reference to `M1`, left `M1` active, and closed the app fully
- **WHEN** the user relaunches offline, opens Level, presses `CLR`, and taps `M1`
- **THEN** `M1` is active both before clearing and after recall, and the saved value matches the previous session
- **AND** returning the phone to the saved pose centers the markers and shows zero

### Requirement: Accessible calibration controls

Level SHALL expose the active reference and each calibration key's purpose, selected state, and availability to screen readers. A memory key SHALL expose its stored value or empty state and accessible actions for saving and recalling. Instructions and accessible text SHALL be available in English and Polish without diacritics in the Polish copy.

#### Scenario: Save a reference using a screen reader

- **GIVEN** `USR` is active and the user focuses an empty memory key with a screen reader
- **WHEN** the user invokes its save action
- **THEN** the key exposes the stored roll and pitch and the user can recall the slot through its accessible action

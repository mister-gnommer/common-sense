# speed-instrument Specification

## Purpose

Let users check the phone's current speed and see how it has changed during the current app run, even offline when the phone can obtain a usable location fix.

## Requirements

### Requirement: Live Speed readout

With a fresh, valid device speed, `SPD` SHALL show a vertical speed tape with a green boxed current reading rounded to whole km/h. The tape SHALL scroll past the pointer as the reading changes and SHALL omit negative tick values. The cyan `FIX` readout SHALL show the same update's horizontal position accuracy as `±` whole metres, or a dash when unavailable.

#### Scenario: Read a speed and fix accuracy without internet access

- **GIVEN** foreground permission is granted, location is enabled, and the phone has no internet access
- **WHEN** a fresh location update reports 13 m/s with 9 m horizontal accuracy
- **THEN** the pointer shows `47` under the `KM/H` unit and the `FIX` readout shows `±9 m`

#### Scenario: Accept a stationary reading without fix accuracy

- **WHEN** a fresh update reports 0 m/s and has no usable horizontal accuracy
- **THEN** the pointer shows `0`, the visible tape has no negative labels, and `FIX` shows a dash

### Requirement: Speed trend

Speed SHALL display a magenta arrow beside the pointer when the current speed differs from the preceding valid reading by at least 1 km/h. It SHALL point up for an increase and down for a decrease. The arrow SHALL be absent on the first reading after starting or regaining a fix and for smaller changes.

#### Scenario: Observe rising, falling, and steady speed

- **GIVEN** valid successive updates from the same uninterrupted stream
- **WHEN** speed changes from 36 to 40 to 38 to 38 km/h
- **THEN** the second reading shows an up arrow, the third a down arrow, and the fourth no arrow

### Requirement: Session speed statistics

While live, Speed SHALL display the highest speed (`MAX`) and arithmetic mean (`AVG`) of all accepted readings in the current app run, rounded to whole km/h. Only accepted foreground readings SHALL contribute, including valid zeroes. The statistics SHALL survive navigation, backgrounding, and temporary fix loss within the same app run and SHALL reset on a fresh process launch.

#### Scenario: Count a stop in the average

- **WHEN** the current app run accepts speeds of 36, 72, and 0 km/h
- **THEN** `MAX` shows `72` and `AVG` shows `36`

#### Scenario: Resume within an app run

- **GIVEN** the app run has accepted 36 and 72 km/h
- **WHEN** the dashboard resumes after returning from Level, coming back from the background, or being remounted in the same process, and the next accepted update is 18 km/h
- **THEN** `MAX` shows `72` and `AVG` shows `42`

#### Scenario: Start a fresh app run

- **GIVEN** a previous app process accepted readings
- **WHEN** a new process accepts its first reading of 18 km/h
- **THEN** both statistics show `18`

### Requirement: Tap to grant Speed access

Speed SHALL request foreground location permission only after the user activates its permission action in the `SPD` tile. When granted, the tile SHALL be read-only and acquisition SHALL start automatically when the app is active and the dashboard is in view. When denied, Speed SHALL show a localized permission status and offer a retry when the OS permits it or an action to open app settings otherwise.

#### Scenario: Enable Speed on first use

- **GIVEN** the app has never requested location permission
- **WHEN** the dashboard opens
- **THEN** Speed offers an enable action and the system permission dialog stays closed
- **AND** activating the tile's action requests foreground permission, after which granting it starts acquisition

#### Scenario: Tap Speed after granting permission

- **GIVEN** foreground permission is granted and Speed is live or waiting for a fix
- **WHEN** the user taps the Speed tile
- **THEN** the dashboard stays in view and Speed continues its current acquisition or live display without triggering a permission request, settings action, or subscription restart

#### Scenario: Recover after permission denial

- **WHEN** the user denies permission and returns to the dashboard
- **THEN** Speed shows the permission status without prompting again on its own
- **AND** the tile offers a new request if the OS allows it or an app settings action if it does not
- **AND** granting permission in app settings starts acquisition when the user returns to the dashboard

### Requirement: Speed readiness and unavailable states

Speed SHALL show a localized waiting status while acquiring a valid fix and after the current reading expires. If the device cannot supply location, location services are off, or a watch fails, Speed SHALL show the striped `INOP` placard with a localized reason. Numeric readings and the trend arrow SHALL be hidden until a fresh valid speed is available.

#### Scenario: Wait through an unusable or delayed fix

- **GIVEN** Speed is acquiring location or its last reading has expired
- **WHEN** the platform delivers a missing, negative, non-finite, stale, future-dated, or out-of-order speed sample
- **THEN** the sample changes neither the displayed readings nor the session statistics
- **AND** the next fresh valid sample restores the live readout without using the previous trend baseline

#### Scenario: Return after enabling device location

- **GIVEN** the user previously granted foreground permission and device location services are off
- **WHEN** the dashboard opens
- **THEN** Speed shows `INOP` with a location-disabled reason
- **AND** enabling services and returning to the dashboard restores acquisition without a new permission prompt

### Requirement: Foreground Speed sampling

Speed SHALL check location availability and foreground permission before subscribing. It SHALL collect readings only while the dashboard is focused and the app is active, with at most one subscription. It SHALL stop sampling on blur or backgrounding and wait for a fresh fix on return. The app SHALL neither persist nor transmit location fixes or Speed statistics.

#### Scenario: Suspend and resume Speed sampling

- **GIVEN** Speed is live or starting its location subscription
- **WHEN** the user opens Level details or backgrounds the app
- **THEN** Speed releases the subscription, including one that completes startup after the dashboard stops being active
- **AND** returning to the active dashboard rechecks access and waits for a new reading before showing live values

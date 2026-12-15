# cockpit-footwell Specification

## Purpose

Let users discover a decorative pilot's footwell beneath the sensor dashboard and return to their instruments at any time.

## Requirements

### Requirement: Hidden dashboard reveal

An upward drag SHALL lift the dashboard with resistance to reveal the cables, rivets, and warning placard when it starts on the fully visible footer at rest at the bottom of the dashboard. The footwell gesture SHALL leave ordinary scrolling and the system's bottom-edge gesture available.

#### Scenario: Release a short, slow pull

- **GIVEN** the dashboard is settled at the bottom with the footer fully visible
- **WHEN** the user drags it upward slowly for less than a quarter of the viewport height and releases
- **THEN** the peek layer is visible during the pull and the dashboard returns to its starting position at release

#### Scenario: Finish scrolling to a partly visible footer

- **GIVEN** the footer is only partly visible on a short screen
- **WHEN** the user drags upward from the visible part of the footer
- **THEN** the drag scrolls the dashboard, and a new drag can lift the panel once the dashboard has settled at the bottom

#### Scenario: Scroll or swipe outside the footer

- **WHEN** the user scrolls the instrument grid or starts a swipe at the system's bottom edge
- **THEN** the footwell gesture does not claim the swipe

### Requirement: Open the footwell

On release of a footer pull, the app SHALL reveal the footwell if net upward travel is at least half the usable viewport height, or at least one quarter of that height with an upward release speed of at least 1,500 dp/s. The usable viewport excludes system safe-area insets. An accepted opening SHALL give one heavy haptic when supported.

#### Scenario: Open with a long pull

- **WHEN** the user pulls the footer up by half the viewport height or farther and releases slowly
- **THEN** the footwell opens

#### Scenario: Open with a quick flick

- **WHEN** the user pulls the footer up by at least a quarter of the viewport height and releases at or above the upward speed threshold
- **THEN** the footwell opens

#### Scenario: Cancel a pull

- **WHEN** the gesture is cancelled, the app is backgrounded during the pull, or the release meets neither opening rule
- **THEN** the dashboard returns to its starting position without an opening haptic

#### Scenario: Reverse the pull or satisfy only one flick condition

- **WHEN** the user reverses a long drag and releases below the distance and velocity rules, flicks faster than 1,500 dp/s without reaching one quarter of the viewport, or releases slowly between one quarter and one half of the viewport
- **THEN** the dashboard returns without opening

### Requirement: Footwell artwork and idle motion

The footwell SHALL show the handed-off pilot's legs and sneakers, rudder pedals, cables, LACE annunciator, and painted floor with the footprint. With Reduce Motion off and the phone level, the pedals and feet SHALL alternate, the untied laces SHALL swing out of phase, and LACE SHALL blink.

#### Scenario: See the pilot at rest

- **GIVEN** the phone is level and Reduce Motion is off
- **WHEN** the footwell opens
- **THEN** the feet alternate in sync with their pedals
- **AND** the left laces swing separately, the right shoe shows its bow and price sticker, and the amber LACE annunciator blinks

### Requirement: Rudder response to phone tilt

With Reduce Motion off, the footwell SHALL progressively favor the left pedal at negative physical roll and the right pedal at positive physical roll, holding the matching foot and pedal pressed at 6° of roll or more in either direction. The response SHALL use roll before the Level calibration is applied.

#### Scenario: Tilt in either direction with a custom Level zero

- **GIVEN** a custom Level reference saved at +12° of roll is active and the footwell is open
- **WHEN** the user holds the phone at −8° of physical roll and then at +8°
- **THEN** the left foot and pedal hold first and the right foot and pedal hold second, with the opposite foot and pedal at rest in each pose

#### Scenario: Tilt is unavailable

- **GIVEN** Reduce Motion is off
- **WHEN** the footwell opens without a current roll reading or the reading becomes unavailable
- **THEN** both feet alternate as they do with the phone level, and the footwell can still be closed

### Requirement: Return to the dashboard

The footwell SHALL provide `HOM` as its sole visible control. Activating it, releasing a downward swipe on the open scene after at least one eighth of the usable viewport height, or pressing Android Back during opening or while open SHALL restore the dashboard at its previous scroll position and preserve the Level reference. An accepted close SHALL give one light haptic when supported.

#### Scenario: Close and use Level again

- **GIVEN** the footwell was opened from a scrolled dashboard with `M2` active
- **WHEN** the user closes it with `HOM`, a downward swipe, or Android Back
- **THEN** the dashboard returns at the same scroll position with `M2` still active
- **AND** the Level tile still opens its detail screen

#### Scenario: Press Android Back during a transition

- **WHEN** the user presses Android Back while the footwell is opening or closing
- **THEN** the dashboard is restored without exiting the home route or repeating the close haptic
- **AND** dashboard interaction and accessibility focus return when the dashboard is fully restored

### Requirement: Reduced motion in the footwell

With the system's Reduce Motion setting enabled, the app SHALL retain the footer reveal and close controls, settle the panel without an animated transition after the gesture, and keep the legs, pedals, laces, and LACE annunciator static with LACE steadily lit.

#### Scenario: Open and close with Reduce Motion enabled

- **WHEN** the user opens the footwell, tilts the phone, and closes with `HOM` with Reduce Motion enabled
- **THEN** the footwell shows a static pose and steady LACE light until it closes
- **AND** the dashboard returns without a spring animation

#### Scenario: Change Reduce Motion while the footwell is open

- **GIVEN** the footwell is open with animated feet, laces, and LACE light
- **WHEN** the user enables Reduce Motion in system settings and returns to the app
- **THEN** the scene is static with LACE steadily lit without requiring a relaunch

### Requirement: Offline and accessible footwell

The footwell SHALL use bundled content and work offline. Its screen reader label, `HOM` action label, and descriptive copy SHALL follow the dashboard's English or Polish locale, using Polish without diacritics. Artwork SHALL stay out of screen reader navigation, and `HOM` SHALL be an accessible button with a touch target of at least 44 × 44 dp.

#### Scenario: Open offline and close with a screen reader

- **GIVEN** the device is offline and the Polish dashboard is active
- **WHEN** the footwell opens and the user navigates it with a screen reader
- **THEN** the scene is identified in Polish and the localized close button can be activated
- **AND** the screen reader skips the artwork and the covered dashboard until the dashboard returns

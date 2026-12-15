# Proposal

## Why

Give the App Store beta a hidden cockpit detail. Lifting the sensor dashboard reveals the pilot's footwell, complete with rudder pedals and an untied shoelace.

## What Changes

- Let an upward pull from the existing dashboard footer lift the panel and reveal the access placard. A long pull or quick flick opens the footwell. A shorter pull settles back to the dashboard.
- Preserve the handoff's cables, legs, sneakers, pedals, and marked floor. The peek shows the beta's actual dashboard, and the footwell has a single `HOM` key.
- Use phone roll to steer the pedals. Let users close the scene with `HOM`, a downward swipe, or Android Back. Respect Reduce Motion and support English and Polish.
- Document the footer gesture in the public README and provide the steps to open and close the footwell in the applicable TestFlight or App Store review information.

## Capabilities

### New Capabilities

- `cockpit-footwell` covers the hidden dashboard gesture, footwell scene, and return to the dashboard.

### Modified Capabilities

## Impact

The home route hosts the reveal. The footwell shares the Level motion stream, the cockpit's plate and key styling, the bundled fonts, and the Lingui catalogs. Gesture recognition, animation, and haptics may require compatible native dependencies and a new development build. The feature runs offline and needs no new sensor permission or stored settings.

# Tasks

## 1. App setup

- [x] 1.1 Set up the Expo TypeScript app and Expo Router home route with `Common Sense` as the display name. Verify a clean dependency install and confirm the app opens the home route in development.
- [x] 1.2 Add lint and typecheck scripts and document the local setup commands in the README. Run the checks and verify the documented start command.

## 2. Dashboard

- [x] 2.1 Set up Uniwind and load the bundled B612 fonts. Verify the dashboard renders its dark palette, cockpit typography, and readable light status-bar content.
- [x] 2.2 Build the panel surface and Coming Soon content with standard native views and text. Verify the placeholder has a visible instrument code and status without measured values.
- [x] 2.3 Lay out the nine instruments from one list of codes. Verify the full-width Level row, two columns below it, and scrolling on a narrow portrait screen.

## 3. Localization

- [x] 3.1 Select the catalog from the first effective preferred locale at launch. Add a unit test runner and a test script covering Polish first, English first, unsupported first with Polish later, and an absent language code. Run the test script.
- [x] 3.2 Compile and bundle both Lingui catalogs. Translate panel text and each accessibility label with its instrument name and status. Verify both languages, matching codes, and plain-letter Polish copy.
- [x] 3.3 Add and document extract, compile, and catalog checks. Confirm the checks pass on the complete catalogs and fail for a stale catalog or a missing direct Polish translation, including when English fallback is possible.

## 4. Physical-phone acceptance

- [x] 4.1 Open the dashboard in portrait on a physical phone using Expo Go or another native run method. Confirm all nine Coming Soon panels are reachable without a sensor permission prompt. After the bundle loads, verify the dashboard still renders without internet access. Record the phone platform and run method.

Acceptance result: User confirmed the Expo Go check passed on a physical Android phone.

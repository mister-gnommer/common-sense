# Common sense

## about app

Have you ever wanted to "just check my speed"? Or "see if this thing is level"? Or "check if Earth's magnetic field is acting strange today"?
If you tried one of the most popular apps in the store, you probably got a cesspool of ads with the feature you wanted hidden behind a tiny dismiss button.
That happened to me with the first two, so I decided to do something about it. Here it is, a 100% ad-free, 100% open-source, and 100% offline app that lets you use the sensors in the phone you already paid for. That's just common sense.
If you like it, you can [buy me a coffee](https://buymeacoffee.com/mister.gnommer). I won't bug you about it 😉

## functions

Some panels give you more options when you tap them. For the others, everything is right there on the home screen.

> [!NOTE]
> We all know someone who says, "Buy me my favourite candy if the shop has it." Well, of course. The same goes for your phone. A panel can only show a reading if your phone has the sensor it needs.

### level

Use your phone as a spirit level, only better. Tap panel to access additional features, including custom ZERO.

### speed

Tap `Enable location` on `SPD` to grant access. The dashboard shows live speed in km/h, a trend arrow, fix accuracy in metres, and the maximum and average for the current app run. The gauge works offline whenever your phone can get a usable location fix.

### level

Check if something is level. The dashboard shows live roll and pitch, two vials, and a mini scope. Tap the panel for a larger scope and overall inclination. Press `ZERO` to set a custom zero, hold `M1`, `M2`, or `M3` to save it, and tap the slot to recall it. `CLR` returns to the default zero. Saved calibrations stay on the phone across app launches.

### acceleration

> [!NOTE]
> Coming soon

How fast can you swing your phone?

### light

> [!NOTE]
> Coming soon

Check the light intensity around you.

### barometer

> [!NOTE]
> Coming soon

Check the atmospheric pressure.

### magnetic

> [!NOTE]
> Coming soon

Is it me, or is something pulling us together?

### NFC

> [!NOTE]
> Coming soon

See what that NFC chip is really saying.

### gravity

> [!NOTE]
> Coming soon

Check how strong gravity is where you are.

### temperature

> [!NOTE]
> Coming soon

Take a peek at the temperature inside your phone. If it's doubling as a hand warmer, something might be wrong.

### volume

> [!NOTE]
> are your pipes too loud?

### cockpit footwell

Scroll to the `OFFLINE · AD-FREE · OPEN SOURCE` footer if needed and let the dashboard settle. With the footer fully visible, drag it upward by at least half the usable screen height and release. Tilt your phone to move the rudder pedals. Tap `HOM`, swipe down, or press Android Back to return to the dashboard.

## boring tech details

### stack

- React Native with Expo and Expo Router
- Uniwind
- EAS Build
- Maestro
- Zustand with MMKV
- Lingui

### local development

Use Node.js 24 LTS (24.3 or later) and the [Expo native build tools](https://docs.expo.dev/develop/development-builds/introduction/). The development build includes MMKV.

```sh
npm ci
npm run i18n:compile
npx expo run:android --device
```

Use `npx expo run:ios --device` for iOS. After the development build is installed, use `npm start` for JavaScript changes. Run the local checks with `npm test`, `npm run lint` (Biome), `npm run typecheck`, and `npm run i18n:check`.

When editing translations, run `npm run i18n:extract`, update the `.po` catalogs, and run `npm run i18n:check` to check sync and Polish coverage. `npm run i18n:compile` generates the bundled catalogs. Start and typecheck run this step automatically.

#### End-to-end tests

With `adb` and `maestro` on your PATH, install the development build on an Android test device or emulator and run `npm run test:maestro`.

The runner prints timings and the local directory for JUnit reports and detailed logs.

### Polish copy

Polish translations use plain Latin letters in place of diacritics (for example, `ą` → `a`, `ć` → `c`, `ł` → `l`, `ó` → `o`). This keeps the cockpit typography consistent with the bundled B612 fonts, which lack several Polish glyphs.

### plan

The first milestone is a working Level tool with zeroing, saved calibrations, and tests. The [design handoff](docs/common-sense-design/README.md) is the approved visual baseline.



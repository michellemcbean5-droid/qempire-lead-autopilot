# AdMob — Action Required Before Revenue Release

⚠️ **The app currently ships Google's TEST ad IDs.** Test ads render and
look real, but they pay **nothing**. Do not submit a "monetized" release
until the real IDs below are in place.

## Test IDs currently in the code (publisher `3940256099942544` = Google test account)

| Where | Field | Test value |
|---|---|---|
| `app.json` plugins → react-native-google-mobile-ads | `androidAppId` | `ca-app-pub-3940256099942544~3347511713` |
| `app.json` plugins → react-native-google-mobile-ads | `iosAppId` | `ca-app-pub-3940256099942544~1458002511` |
| `src/config.ts` → `APP_CONFIG.adMob` | `androidBanner` | `ca-app-pub-3940256099942544/6300978111` |
| `src/config.ts` → `APP_CONFIG.adMob` | `iosBanner` | `ca-app-pub-3940256099942544/2934735716` |

## What Michelle needs to do (her AdMob account, her IDs — never invented)

1. In her AdMob console, open/create the app "Q-Empire Lead Autopilot"
   (Android package `com.qempire.leadautopilot`).
2. Copy the real **App ID** (`ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`)
   into `app.json` for both platforms.
3. Create a **Banner ad unit** and copy its real unit ID
   (`ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ`) into `src/config.ts`.
4. Verify: `adMobUsesTestIds()` in `src/config.ts` must return `false`,
   and the dev-build console warning from `AdBanner` must be gone.

The app detects the test IDs at runtime (`isTestAdId` / `adMobUsesTestIds`
in `src/config.ts`) and warns in development builds while they are present.

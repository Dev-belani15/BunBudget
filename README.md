# BunBudget

[Download the Android APK v1.0.2 (debug build)](https://github.com/Dev-belani15/BunBudget/raw/refs/heads/main/downloads/BunBudget-1.0.2.apk)

Run npm ci with Node 24, then npm run sync. The shared interface lives in www. Open www/index.html for a local preview with separate storage.

On macOS, run npx cap open ios, select the App target and set your signing team to run on iPhone. The bundle ID app.pocket.bunbudget is provisional. The iPhone build requires Xcode and has not been tested.

For Android run npx cap open android or use gradlew assembleDebug from android with ANDROID_HOME and JAVA_HOME configured. The provided debug APK is for testing.

The first save replaces the sample view with a personal tracker. Data is stored in localStorage with no cloud sync or backup. Clearing app data or uninstalling can erase it. The currency selector changes the displayed unit for all months without conversion.

## Version 1.0.2

The app now checks for conflicting changes before saving and protects unreadable data from being overwritten. The amount label updates when you select a currency.

Future months are for budget planning. Expenses must be dated today or earlier according to the device's local calendar. If you recorded a future expense with an earlier version, use Review future-dated expenses to change its date or delete it. It remains excluded from spending until the recorded date arrives.

Run npm test to check expense dates, month changes, and existing data.


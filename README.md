# BunBudget

**A simple personal budget and expense tracker for Android and iOS — local-first, no account, no cloud.**

![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-blue)
![Built with](https://img.shields.io/badge/built%20with-Capacitor-119EFF)
![License](https://img.shields.io/badge/license-MIT-green)

## Download

[Download the Android APK v1.0.2 (debug build)](https://github.com/Dev-belani15/BunBudget/raw/refs/heads/main/downloads/BunBudget-1.0.2.apk)

> The provided APK is a debug build for testing.

## Features

- Monthly budget planning, including future months
- Expense tracking with date validation — expenses must be dated today or earlier
- Review flow for future-dated expenses from earlier versions
- Currency selector with updating amount labels
- Conflict checks before saving, and protection for unreadable data
- Local-first storage — your data stays on your device, no account and no cloud sync

## Tech Stack

- Capacitor (Android + iOS from one shared web interface in `www`)
- JavaScript, HTML, CSS
- Node.js 24

## Getting Started

Run `npm ci` with Node 24, then `npm run sync`. The shared interface lives in `www` — open `www/index.html` for a local preview with separate storage.

**Android:** run `npx cap open android`, or use `gradlew assembleDebug` from `android` with `ANDROID_HOME` and `JAVA_HOME` configured.

**iOS (macOS):** run `npx cap open ios`, select the App target and set your signing team to run on iPhone. The bundle ID `app.pocket.bunbudget` is provisional. The iPhone build requires Xcode and has not been tested.

**Tests:** run `npm test` to check expense dates, month changes, and existing data.

## Honest Notes

- The first save replaces the sample view with a personal tracker.
- Data is stored in localStorage with no cloud sync or backup. Clearing app data or uninstalling can erase it.
- The currency selector changes the displayed unit for all months without conversion.

## Version 1.0.2

- Checks for conflicting changes before saving
- Protects unreadable data from being overwritten
- Amount label updates when you select a currency
- Future months are for budget planning; future-dated expenses stay excluded from spending until their recorded date arrives

## License

MIT — see [LICENSE](LICENSE).

---

Built by [Dev Belani](https://github.com/Dev-belani15)

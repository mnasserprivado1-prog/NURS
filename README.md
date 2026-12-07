# Maternal Platform — Android APK

This repository wraps the supplied Maternal Nursing learning website in an Android app using Capacitor.

## Build the APK on GitHub

1. Create a new GitHub repository.
2. Upload all files and folders from this project to the repository root.
3. Open **Actions** and enable workflows if GitHub asks.
4. Select **Build Maternal Platform APK** and press **Run workflow** (or push to `main`).
5. When the workflow finishes successfully, open its run page and download the **maternal-platform-apk** artifact.
6. Extract the downloaded ZIP; install `app-debug.apk` on Android.

## App details

- App name: Maternal Platform
- Android application ID: `com.mn.maternalplatform`
- Launcher icon: `resources/icon.png` (provided department logo)
- Web content: `www/`

## Notes

- This workflow creates a debug APK for direct testing/installation. A Play Store release requires a signed release build and a private signing key.
- Google sign-in in the website is not configured until a Google OAuth Client ID is added to `www/js/auth-progress.js` and the corresponding Android/web OAuth settings are configured. The website's local student sign-in and on-device progress remain available.
- Website assets and PDF folders are bundled into the app. Features that depend on external online services still require internet access.

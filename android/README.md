# Hospital Login Android app

This Android WebView app opens the canonical live hospital login at `https://hospital.coaxn.com/login`. The deployment on `hospital-api.coaxn.com` sets its Auth.js callback to `hospital.coaxn.com`; using the canonical host keeps the login and host-scoped session cookie on the same origin.

The app records main-page network/HTTP failures and JavaScript console errors. Tap the red **App issue · diagnostics** button to inspect or copy diagnostics for support.

The hospital/super-admin dashboard itself is already responsive (sidebar on desktop, its own mobile nav bar on phones), so this app is a thin WebView wrapper — it doesn't inject CSS or rebuild any native navigation on top of the page.

## Build (debug)

Open this `android` folder in Android Studio, allow Gradle sync, then choose **Build > Build APK(s)**. The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

The build needs Android SDK Platform 35 and Android Gradle Plugin 8.7.3. To build from a terminal with Gradle installed, run `gradle assembleDebug` from this folder.

## Release build (signed, for handing to clients)

The release build type reads signing credentials from `android/keystore.properties` (gitignored, not present on a fresh checkout) pointing at a keystore kept **outside this repo entirely**.

1. Create `android/keystore.properties` with:
   ```properties
   storeFile=/absolute/path/to/hospital-login-release.jks
   storePassword=...
   keyAlias=hospital-login
   keyPassword=...
   ```
2. In Android Studio: **Build > Generate Signed Bundle / APK > APK**, select the existing keystore/alias, choose the `release` build variant.
   From a terminal: `gradle assembleRelease` (same keystore.properties is picked up automatically). The signed APK is written to `app/build/outputs/apk/release/app-release.apk`.

**Keep the keystore and its passwords backed up somewhere durable outside git (password manager, private storage) — losing them means future app updates can never be signed with the same identity again, and Android won't let an update install over an existing install signed with a different key.**

# Hospital Login Android app

A native Kotlin + Jetpack Compose app (no WebView) that talks to the token-based
JSON API at `https://hospital.coaxn.com/api/mobile/**`. Logging in reuses the
same email/password as the website; a long-lived JWT is stored via Jetpack
DataStore and attached to every request by an OkHttp interceptor.

## Structure

- `data/SessionStore.kt` — DataStore-backed session persistence.
- `network/` — Retrofit `ApiService`, Moshi DTOs, `ApiClient` singleton.
- `ui/nav/` — `Destinations.kt` (routes + role-based nav items) and `AppNavHost.kt`
  (Scaffold + bottom `NavigationBar` + `NavHost`).
- `ui/login/`, `ui/dashboard/` — login and dashboard (stat cards + 14-day trend chart).
- `ui/appointments/`, `ui/doctors/`, `ui/patients/` — list/detail/create flows for
  each domain (receptionist + hospital admin).
- `ui/users/`, `ui/settings/` — staff user management and hospital settings
  (profile, logo, message templates, custom WhatsApp menu) — hospital admin only.
- `ui/superadmin/` — platform overview, hospitals list/detail/create, WhatsApp
  connection monitoring — super admin only.

Each screen follows the same `AndroidViewModel` + `StateFlow<UiState<T>>` pattern.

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

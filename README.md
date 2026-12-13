# ascend-life-rpg

**ASCEND 21 · Open Access**

[Play ASCEND](https://ascend-aster.wavymallard32.chatgpt.site)

ASCEND turns daily activities into a fantasy RPG. Complete quests, raise a dragon, explore five realms and collaborate with friends while tracking personal goals.

![The five realms of Aster](Web/map.webp)

## Project layout

- **Web** contains the full game, the server Worker and the build scripts.
- **Android** contains the Java companion and its widget.
- **iOS** contains SwiftUI and WidgetKit sources and an XcodeGen configuration.

## Build and test

Use Python 3, Node.js 24 and npm.

```sh
cd Web
npm ci
npm test
```

The test command rebuilds the Worker and runs simulated player sessions against an in-memory database. The full hosted app needs Sites authentication and a D1 database. GitHub Pages alone cannot run the backend. Deployment-specific identifiers are excluded.

## Getting started

Share the website link. [Guests](https://ascend-aster.wavymallard32.chatgpt.site/guest) play without an account. See [access setup](Web/ACCESS.md) for cloud options. The full game is on the web. On a phone use Add to Home Screen or Install app. Open Guide & settings to choose your name, goal, preferred session length, accessibility and dragon coaching style. You can change quests by tapping their titles. Social profiles are optional.

## Play
- Open Dragon Sanctuary to check in, make a 7-, 14- or 30-day plan and track one mission per day. Weekly boss missions give extra XP. Missed days do not skip missions.
- Talk to your dragon by typing or through browser-dependent dictation. Your browser may send speech audio to its provider. Speech output uses the system voice. Coaching uses a browser LanguageModel when already available and guided suggestions otherwise. You can update or erase remembered preferences in settings. Chat messages are session-only.
- Open World map to explore five regions and choose the outcome of each chapter. Use 3D Village in Aster when WebGL is supported. The campaign can be played without 3D.
- Calendar exports local session times as an ICS file with ten-minute alerts. Import it into your calendar. This is one-way. Your calendar controls notification delivery. Private titles are selected by default.
- Insights calculates the activity score from days earning XP. The level estimate uses the last seven days. Attribute history is available starting in this release.
- Mobile and activity accepts a step total for review. The companion apps pass it in the URL fragment when requested. Sign in first, then review and save. The device's browser history may include this fragment.

## Privacy and recovery
Cloud saves require online authentication. Keep the app open during an outage for queued changes to sync on reconnection. Check Synced before closing or signing out. Signing out clears local progress and the recovery copy on this browser. Keep exported JSON files private. They contain the journal and personal check-ins. Only import your own backups. Browser data persists between visits, so use a trusted device. Friends see aliases and lifetime XP, guild members see aliases and contributions. Friend and guild codes are separate from sign-in. Do not share passwords or recovery files.

## Mobile source
Native companions launch the online game in a browser and offer step tracking, reminders, widgets and quick links. They are not standalone native ports. The Android test build is signed with a development key. Previous builds signed with a different key must be uninstalled first, which clears local companion settings and device step history. It does not delete an account's cloud save. Prefer the website for general distribution.

For the Android source build put platform 35 in Android/android-35, build tools 35 in Android/android-15 and Eclipse ECJ 3.39 in Android/ecj.jar. Run bash compile.sh in Android on Linux with Java 21, zip, openssl and keytool. It creates a new local test key. Use your own production signing setup for distribution.

On macOS use XcodeGen in iOS, run xcodegen generate, open Ascend.xcodeproj, choose your development team and unique bundle identifiers, then build both targets. iOS was not built in Linux. No app store publication or production signing is included.

## Web build and testing
Run npm ci and then python3 build.py inside Web. The Worker uses Sites-managed identity and D1 bound as DB. Never expose the Worker directly without a trusted identity gateway. On Node 24, run `npm ci` followed by `npm test`. Tests use SQLite in memory, simulated identities, and a mock renderer. They do not contact user databases or prove live sign-in, device rendering, push delivery or voice quality. The interface is English. Large text, contrast, reduced motion and simple dashboard options are provided. Formal accessibility certification and load testing are not included.

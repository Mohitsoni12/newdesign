# EliteChess — Native Android (Kotlin + Jetpack Compose)

Native Android implementation of **EliteChess** located in `android-kotlin/` alongside the web app.

## Features Included
- **Themed Loading Splash Screen** with the EliteChess crimson fortress artwork and animated beveled progress bar.
- **5-Tab Bottom Navigation**: `Courses` | `Train` | `Home` *(default)* | `Chat` | `Tournament`.
- **Self-Contained Kotlin Chess Engine (`ChessEngine.kt`)**: Full FEN parsing/serialization, legal move validation, castling, en passant, pawn promotion, check/checkmate/stalemate detection, SAN notation, and calibrated `BotAi`.
- **Courses & Interactive Coach Path**: PDF-ordered categories (no Elo overlay pills), zoomed `Ruy Lopez` board preview, vertical S-curve unit map, and flush-bottom transparent chibi coach steps with arrows and rings.
- **Train Mode & Play Arena**: 3-heart interactive puzzle drills with `Retry`/`Hint`/`You found it!`, sparring bots ladder, and full bot match arena with flip, undo, resign, move history, and promotion picker.
- **Profile, Friends, Achievements & QR Share**: Blush-rose pastel header, editable `@username`, 2×2 mini rook-knight board, centered transparent chibi cutout, 3 pinnable achievement slots, 7-day Progress dot chart, 2×2 Overview, Friends search/email invite, Settings, and pastel checkerboard Compose `Canvas` QR share card with native Android `Intent.ACTION_SEND`.
- **Offline DataStore Persistence**: Saves profile, balance, streak, themes, piece style, solved puzzles, completed lessons, friends, pinned badges, empire upgrades, chat messages, recent matches, and sound settings via Preferences DataStore + `kotlinx.serialization`.
- **All 34 Custom Assets Bundled**: Copied into `app/src/main/res/drawable-nodpi/`.

## How to Open & Build Locally
1. Pull or sync this repository to your local machine.
2. Open **Android Studio** (Ladybug 2024.2+ recommended).
3. Choose **File → Open** and select the **`android-kotlin`** folder (not the parent web repo root).
4. Let Android Studio sync Gradle (`Gradle 8.9`, `AGP 8.7.3`, `Kotlin 2.0.21`, `compileSdk 35`, `minSdk 24`).
5. Run on an emulator or physical Android device using **Run ▶**.

> **Note:** The cloud preview environment runs web tooling only and does not execute Gradle/Android builds. You may adjust SDK/AGP versions if your local Android Studio uses a different toolchain.

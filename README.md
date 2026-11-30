# VPN

The unified self-hosted private **VPN** app for **macOS**, **Web**, **iOS**, and **Android**, built with [Stacks](https://stacksjs.org), STX, Craft, and [`ts-vpn`](https://github.com/stacksjs/ts-vpn).

## Features

- **One-Click Encrypted VPN**: Route all system traffic through your own self-hosted exit regions with `⌘⇧C` quick toggle and optional auto-connect on launch.
- **Built-In Kill Switch**: Blocks unprotected outbound packets via macOS `pf` rules if the connection drops unexpectedly, with optional local LAN access.
- **Standalone Apple System Settings (`⌘,`)**: Dedicated macOS Settings window with General, Connection & DNS, Appearance, System Helper, Software Update (live self-updater), and About panes that sync live across windows.
- **Menu Bar Compact Popover**: Open `/app?compact=1` for a native menu bar popover with instant region switching.
- **Companion Native iOS & Android Apps**: Built directly from STX via Craft (`resources/native/mobile/`) with QR pairing (`vpn://` and `buddyvpn://`), Siri Shortcuts, Lucide Android vector icons, and native iOS `NEPacketTunnelProvider` sources (`resources/native/ios/`).

## Quick Start

```bash
bun install
./buddy dev           # Web + STX app UI at http://localhost:3000/app
bun run dev:desktop   # Native macOS Craft desktop app
bun run build:desktop # Package macOS desktop app
bun run build:ios     # Generate native iOS Xcode project via Craft
bun run build:android # Build native Android APK via Craft & Gradle
bun run build:mobile  # Build both iOS and Android apps
```

## License

MIT

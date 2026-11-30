# VPN

A standalone macOS and web VPN app built with [Stacks](https://stacksjs.org), STX, Craft, and [`ts-vpn`](https://github.com/stacksjs/ts-vpn).

## Features

- **One-Click Encrypted VPN**: Route all system traffic through your own self-hosted exit regions.
- **Built-In Kill Switch**: Block unprotected packets via macOS `pf` rules if the connection drops unexpectedly.
- **Exit Location Switcher**: Search and switch between deployed exit regions with instant reconnect.
- **Mobile QR Pairing**: Generate local QR codes to pair phones and tablets with your private VPN coordinator.
- **Menu Bar Compact Mode**: Open `/app?compact=1` for a compact menu bar popover experience.

## Quick Start

```bash
bun install
./buddy dev          # Run web + STX app UI at http://localhost:3000/app
bun run dev:desktop  # Open the native macOS Craft desktop app
bun run build:desktop
```

## License

MIT

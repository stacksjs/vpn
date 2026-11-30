import type { DesktopConfig } from '@stacksjs/types'

/**
 * The Mac app: native Craft screens in resources/native plus the STX desktop
 * views in resources/views/app.stx, backed by this app's local VPN API agent.
 *
 * `bun run dev:desktop` opens the native Mac app;
 * `bun run dev` runs the STX web & desktop UI locally;
 * `bun run build:desktop` builds a signed `.app` bundle.
 */
export default {
  macos: {
    appName: 'VPN',
    bundleId: 'org.stacksjs.vpn',
    agent: true,
    nativeScreens: ['Main'],
    window: { width: 1180, height: 760, minWidth: 720, minHeight: 500 },
  },
} satisfies DesktopConfig

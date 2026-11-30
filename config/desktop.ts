import type { DesktopConfig } from '@stacksjs/types'

/**
 * Desktop configuration for VPN.
 *
 * - `webview`: Craft desktop window hosting the full STX app at `/app` with a
 *   tight, zero-waste 1060x660 default window and hidden macOS titlebar.
 * - `macos`: Native Craft AppKit host (`resources/native/Main.stx`) backed by
 *   the same loopback VPN agent (`routes/api.ts` + `app/Desktop/Agent.ts`).
 */
export default {
  macos: {
    appName: 'VPN',
    bundleId: 'org.stacksjs.vpn',
    agent: true,
    nativeScreens: ['Main'],
    window: { width: 1060, height: 660, minWidth: 740, minHeight: 540 },
  },
  webview: {
    appName: 'VPN',
    appId: 'org.stacksjs.vpn',
    description: 'Self-hosted private VPN for macOS built with Stacks, STX, Craft, and ts-vpn.',
    window: {
      title: 'VPN',
      width: 1060,
      height: 660,
      titlebarHidden: true,
    },
    agent: {
      startPath: '/app',
      appRoutes: true,
      views: 'resources/views',
      components: ['resources/components'],
    },
    macos: {
      bundleId: 'org.stacksjs.vpn',
      minimumSystemVersion: '15.0',
      category: 'public.app-category.utilities',
    },
  },
} satisfies DesktopConfig

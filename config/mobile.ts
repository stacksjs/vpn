import type { MobileConfig } from '@stacksjs/types'
import process from 'node:process'
import { env } from '@stacksjs/env'
import { withPairedMobileVersion } from '../app/Support/mobileRelease'
import pkg from '../package.json'

const envVars = typeof Bun !== 'undefined' ? Bun.env : process.env
const mobileUrl = (envVars.MOBILE_URL || '').trim() || (env.APP_ENV === 'production' ? 'https://vpn.localtunnel.dev' : 'http://localhost:3000')
const origin = new URL(mobileUrl).origin

const nativeScreens = {
  '/': 'Connect',
  '/locations': 'Locations',
  '/settings': 'Settings',
} as const

const tabs = [
  { id: '/', title: 'VPN', symbol: 'shield.lefthalf.filled' },
  { id: '/locations', title: 'Locations', symbol: 'globe' },
  { id: '/settings', title: 'Settings', symbol: 'gearshape' },
]

const crashReporting = {
  host: env.BUGHQ_HOST || 'https://bughq.org',
  environment: envVars.BUGHQ_MOBILE_ENVIRONMENT || 'production',
}

const vpnMobile = {
  crashReporting,
  ios: {
    appName: 'VPN',
    bundleId: envVars.IOS_BUNDLE_ID || 'org.stacksjs.vpn',
    version: pkg.version,
    buildNumber: envVars.IOS_BUILD_NUMBER || '1',
    deploymentTarget: '16.0',
    teamId: env.APPLE_TEAM_ID || '3JJRNQW6B7',
    testFlightGroups: ['Team'],
    crashReporting: { key: envVars.BUGHQ_IOS_KEY || undefined },
    renderer: 'native',
    nativeScreensDir: 'resources/native/mobile',
    nativeScreens,
    tabs,
    url: mobileUrl,
    associatedDomains: ['applinks:vpn.localtunnel.dev'],
    appearance: 'system',
    darkMode: true,
    backgroundColor: '#f4f7f5',
    backgroundColorDark: '#090e0c',
    tintColor: '#059669',
    appIcon: 'resources/assets/images/app-icon.png',
    splash: {
      accent: '#059669',
      size: 96,
      shape: 'rounded',
    },
    orientations: ['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right'],
    urlSchemes: ['vpn', 'buddyvpn'],
    privacy: {
      tracking: false,
      collectedDataTypes: [],
      accessedApiTypes: [
        {
          type: 'NSPrivacyAccessedAPICategoryUserDefaults',
          reasons: ['CA92.1'],
        },
      ],
    },
    usageDescriptions: {
      NSCameraUsageDescription: 'VPN uses the camera to scan a server pairing QR code from your Mac or self-hosted exit node.',
      NSLocalNetworkUsageDescription: 'VPN connects to your local Mac daemon and self-hosted exit nodes on your network.',
    },
    appShortcuts: [
      {
        id: 'connect-vpn',
        title: 'Connect VPN',
        symbol: 'shield.fill',
        url: 'vpn:///',
        phrases: ['Connect VPN in {app}'],
      },
      {
        id: 'locations',
        title: 'Choose Exit Location',
        symbol: 'globe',
        url: 'vpn:///locations',
        phrases: ['Choose VPN location in {app}'],
      },
    ],
    capabilities: {
      haptics: true,
      secureStorage: true,
      deepLinks: true,
      qrScanner: true,
      localNetwork: true,
      clipboard: true,
      share: true,
    },
  },
  android: {
    appName: 'VPN',
    packageName: envVars.ANDROID_PACKAGE_NAME || 'org.stacksjs.vpn',
    version: pkg.version,
    versionCode: 1,
    minSdk: 26,
    targetSdk: 35,
    crashReporting: { key: envVars.BUGHQ_ANDROID_KEY || undefined },
    renderer: 'native',
    nativeScreensDir: 'resources/native/mobile',
    nativeScreens,
    tabs,
    url: mobileUrl,
    trustedOrigins: [...new Set(['https://vpn.localtunnel.dev', origin])],
    appLinks: [{ host: 'vpn.localtunnel.dev', paths: [{ pattern: '/connect' }, { pattern: '/pair' }] }],
    appearance: 'system',
    darkMode: true,
    backgroundColor: '#f4f7f5',
    backgroundColorDark: '#090e0c',
    appIcon: 'resources/assets/images/app-icon.png',
    splash: {
      accent: '#059669',
      size: 96,
      shape: 'rounded',
    },
    urlSchemes: ['vpn', 'buddyvpn'],
    privacyPolicyUrl: 'https://vpn.localtunnel.dev/privacy',
    capabilities: {
      haptics: true,
      secureStorage: true,
      deepLinks: true,
      localNetwork: true,
      clipboard: true,
      share: true,
    },
  },
} satisfies MobileConfig

export default withPairedMobileVersion(vpnMobile, envVars)

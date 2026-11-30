import type { MobileConfig } from '@stacksjs/types'
import process from 'node:process'
import { env } from '@stacksjs/env'

const mobileUrl = process.env.MOBILE_URL || (env.APP_ENV === 'production' ? 'https://vpn.stacksjs.org' : 'http://localhost:3000')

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

export default {
  ios: {
    appName: 'VPN',
    bundleId: 'org.stacksjs.vpn',
    version: '0.1.0',
    buildNumber: '1',
    deploymentTarget: '16.0',
    renderer: 'native',
    nativeScreensDir: 'resources/native/mobile',
    nativeScreens,
    tabs,
    url: mobileUrl,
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
    orientations: ['portrait'],
    urlSchemes: ['vpn', 'buddyvpn'],
    appShortcuts: [
      {
        id: 'connect-vpn',
        title: 'Connect VPN',
        symbol: 'shield.fill',
        url: 'buddyvpn:///',
        phrases: ['Connect VPN in {app}'],
      },
      {
        id: 'locations',
        title: 'Choose Exit Location',
        symbol: 'globe',
        url: 'buddyvpn:///locations',
        phrases: ['Choose VPN location in {app}'],
      },
    ],
    capabilities: {
      haptics: true,
      secureStorage: true,
      deepLinks: true,
      qrScanner: true,
      localNetwork: true,
    },
  },
  android: {
    appName: 'VPN',
    packageName: 'org.stacksjs.vpn',
    version: '0.1.0',
    versionCode: 1,
    renderer: 'native',
    nativeScreensDir: 'resources/native/mobile',
    nativeScreens,
    tabs,
    url: mobileUrl,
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
    capabilities: {
      haptics: true,
      secureStorage: true,
      deepLinks: true,
      localNetwork: true,
    },
  },
} satisfies MobileConfig

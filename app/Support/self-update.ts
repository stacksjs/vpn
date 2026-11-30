import { createSelfUpdateController } from '@stacksjs/desktop'
import pkg from '../../package.json'

export const selfUpdater = createSelfUpdateController({
  repository: 'stacksjs/vpn',
  currentVersion: pkg.version === '0.0.0' ? '0.1.0' : pkg.version,
  appName: 'VPN',
})

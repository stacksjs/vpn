import { response, route } from '@stacksjs/router'
import { getSettingsPayload, getVpnStatus } from '../Support/vpn-service'

/**
 * Desktop-only routes served on 127.0.0.1 inside the Mac app bundle.
 */
route.get('/api/desktop/status', () => {
  const status = getVpnStatus(false)
  const prefs = getSettingsPayload()
  return response.json({
    app: 'VPN',
    ok: true,
    connected: Boolean(status.connected),
    defaultRegion: status.defaultRegion,
    uptimeSeconds: status.uptimeSeconds,
    settings: prefs.settings,
  })
})

import { response, route } from '@stacksjs/router'
import {
  connectVpnRegion,
  disconnectVpn,
  getPairingPayload,
  getPublicLocation,
  getSettingsPayload,
  getVpnStatus,
  removeVpnHelper,
  updateVpnSettings,
} from '../app/Support/vpn-service'
import { selfUpdater } from '../app/Support/self-update'

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed = await request.json()
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  }
  catch {
    return {}
  }
}

route.get('/health', () => response.json({ ok: true, app: 'VPN' }))

route.post('/status', async (request: Request) => {
  const payload = await readBody(request)
  return response.json(getVpnStatus(payload.refresh === true))
})

route.post('/connect', async (request: Request) => {
  const payload = await readBody(request)
  const region = typeof payload.region === 'string' ? payload.region : ''
  return response.json(connectVpnRegion(region))
})

route.post('/disconnect', () => {
  return response.json(disconnectVpn())
})

route.post('/location', async () => {
  return response.json(await getPublicLocation())
})

route.post('/pairing', async (request: Request) => {
  const payload = await readBody(request)
  if (typeof payload.region !== 'string')
    return response.json({ success: false, error: 'No location given' }, 400)
  return response.json(getPairingPayload(payload.region))
})

route.post('/settings', () => {
  return response.json(getSettingsPayload())
})

route.post('/settings/update', async (request: Request) => {
  const payload = await readBody(request)
  return response.json(updateVpnSettings(payload))
})

route.post('/helper/uninstall', () => {
  return response.json(removeVpnHelper())
})

route.post('/self-update/status', async () => {
  return response.json({ success: true, ...(await selfUpdater.getStatus()) })
})

route.post('/self-update/check', async () => {
  return response.json({ success: true, ...(await selfUpdater.check()) })
})

route.post('/self-update/install', async () => {
  return response.json({ success: true, ...(await selfUpdater.downloadAndInstall()) })
})

route.post('/self-update/relaunch', async () => {
  return response.json({ success: true, ...(await selfUpdater.relaunch()) })
})

import { env } from '@stacksjs/env'
import { response, route } from '@stacksjs/router'
import pkg from '../package.json'
import { selfUpdater } from '../app/Support/self-update'
import { hqStatusFlags, logEvent, reportError } from '../app/Support/telemetry'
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

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed = await request.json()
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  }
  catch {
    return {}
  }
}

route.get('/health', () => response.json({
  ok: true,
  app: 'VPN',
  version: pkg.version,
  environment: env.APP_ENV || 'development',
  hq: hqStatusFlags(),
}))

route.post('/newsletter/subscribe', async (request: Request) => {
  const payload = await readBody(request)
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : ''
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return response.json({ success: false, error: 'Please enter a valid email address.' }, 400)

  const formUrl = String(process.env.COMMSHQ_SIGNUP_FORM_URL || 'https://commshq.org/forms/37b063bb-0554-4768-994a-63234c433e64/submit').trim()
  try {
    const res = await fetch(formUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': 'https://vpn.localtunnel.dev',
      },
      body: JSON.stringify({ email }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      logEvent('VPN newsletter subscribe rejected', { status: res.status })
      return response.json({ success: false, error: detail || 'Could not subscribe right now. Please try again.' }, 502)
    }
    logEvent('VPN newsletter subscriber added', { source: 'website' })
    return response.json({ success: true, message: 'You are on the list for VPN release updates.' })
  }
  catch (error) {
    reportError(error, { route: '/api/newsletter/subscribe' })
    return response.json({ success: false, error: 'Could not reach CommsHQ right now. Please try again.' }, 502)
  }
})

route.post('/status', async (request: Request) => {
  const payload = await readBody(request)
  return response.json(getVpnStatus(payload.refresh === true))
})

route.post('/connect', async (request: Request) => {
  const payload = await readBody(request)
  const region = typeof payload.region === 'string' ? payload.region : ''
  try {
    const result = connectVpnRegion(region)
    logEvent('VPN connect requested', { region, ok: result.success })
    return response.json(result)
  }
  catch (error) {
    reportError(error, { route: '/api/connect', region })
    return response.json({ success: false, error: error instanceof Error ? error.message : 'Connection failed' }, 500)
  }
})

route.post('/disconnect', () => {
  const result = disconnectVpn()
  logEvent('VPN disconnect requested', { ok: result.success })
  return response.json(result)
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

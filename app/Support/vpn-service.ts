import process from 'node:process'
import {
  connect,
  connectionPid,
  connectionUptime,
  coordinatorHealth,
  DEFAULT_REGION,
  disconnect,
  DNS_LABELS,
  helperLogPath,
  helperPresent,
  helperReady,
  loginItemEnabled,
  lookupLocation,
  pairingUrl,
  readCore,
  readIdentity,
  readServers,
  readSettings,
  readTunnels,
  REGIONS,
  setLoginItem,
  uninstallHelper,
  writeSettings,
} from 'ts-vpn/desktop'
import { renderSVG } from 'uqr'
import pkg from '../../package.json'

let shutdownRegistered = false

function ensureShutdownHook(): void {
  if (shutdownRegistered)
    return
  shutdownRegistered = true
  const stop = () => {
    try {
      disconnect()
    }
    catch {}
  }
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
    process.on(sig, () => {
      stop()
      process.exit(0)
    })
  }
  process.on('exit', stop)
}

export function getVpnStatus(refresh = false): Record<string, unknown> {
  ensureShutdownHook()
  const core = readCore(refresh)
  const servers = readServers()
  const tunnels = readTunnels()
  const managedPid = connectionPid()
  const connected = tunnels.some(tunnel => tunnel.localtunnelsRange)

  return {
    success: true,
    supported: process.platform === 'darwin',
    core,
    identity: readIdentity(),
    tunnels,
    connected,
    coordinator: connected ? coordinatorHealth() : { reachable: true, message: null, detail: null },
    managedPid,
    uptimeSeconds: managedPid === null ? null : connectionUptime(managedPid),
    needsPassword: !helperReady(),
    defaultRegion: DEFAULT_REGION,
    regions: REGIONS.map(region => ({
      ...region,
      configured: Boolean(servers[region.id]),
    })),
  }
}

export function connectVpnRegion(region: string): Record<string, unknown> {
  ensureShutdownHook()
  return connect(region) as unknown as Record<string, unknown>
}

export function disconnectVpn(): Record<string, unknown> {
  return disconnect() as unknown as Record<string, unknown>
}

export async function getPublicLocation(): Promise<Record<string, unknown>> {
  if (!readSettings().showLocation)
    return { success: true, location: null, disabled: true }
  return { success: true, location: await lookupLocation() }
}

export function getPairingPayload(regionId: string): Record<string, unknown> {
  const entry = readServers()[regionId]
  const url = pairingUrl(regionId, entry)
  if (!url)
    return { success: false, error: 'No server is deployed in that location yet' }
  return {
    success: true,
    region: regionId,
    url,
    svg: renderSVG(url, { border: 1 }),
  }
}

export function getSettingsPayload(): Record<string, unknown> {
  const settings = readSettings()
  return {
    success: true,
    settings: { ...settings, launchAtLogin: loginItemEnabled() },
    dnsChoices: Object.entries(DNS_LABELS).map(([id, label]) => ({ id, label })),
    helperPresent: helperPresent(),
    helperReady: helperReady(),
    logPath: helperLogPath(),
    versions: { app: pkg.version, cli: readCore(false).version },
  }
}

export function updateVpnSettings(patch: Record<string, unknown>): Record<string, unknown> {
  let loginError: string | undefined
  if (typeof patch.launchAtLogin === 'boolean') {
    const applied = setLoginItem(patch.launchAtLogin)
    patch.launchAtLogin = applied.enabled
    loginError = applied.error
  }
  writeSettings(patch as Parameters<typeof writeSettings>[0])
  return { ...getSettingsPayload(), error: loginError }
}

export function removeVpnHelper(): Record<string, unknown> {
  const removed = uninstallHelper()
  return { ...removed, ...getSettingsPayload() }
}

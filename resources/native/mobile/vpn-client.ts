/**
 * Pure JavaScriptCore/V8 VPN client state, exit locations, DNS settings,
 * and QR pairing URL handling for native iOS & Android STX screens.
 */

export interface VpnRegion {
  id: string
  code: string
  country: string
  city: string
  exitIp: string
}

export type DnsPreset = 'cloudflare' | 'quad9' | 'system'

export interface VpnMobileSettings {
  dns: DnsPreset
  allowLan: boolean
  autoConnect: boolean
}

export interface VpnPairing {
  coordinator: string
  region: string
  authKey?: string
  exitKey?: string
  pairedAt: string
}

export interface VpnSnapshot {
  phase: 'idle' | 'connecting' | 'connected' | 'disconnecting'
  region: string
  uptimeSeconds: number
  deviceKey?: string | null
  coordinator?: string | null
  error: string | null
}

export const REGIONS: VpnRegion[] = [
  { id: 'us-west', code: 'US', country: 'United States', city: 'Hillsboro, Oregon', exitIp: '5.78.108.151' },
  { id: 'eu-central', code: 'DE', country: 'Germany', city: 'Falkenstein, Saxony', exitIp: '138.201.92.41' },
  { id: 'us-east', code: 'US', country: 'United States', city: 'Ashburn, Virginia', exitIp: '' },
  { id: 'eu-west', code: 'NL', country: 'Netherlands', city: 'Amsterdam', exitIp: '' },
  { id: 'ap-east', code: 'SG', country: 'Singapore', city: 'Singapore', exitIp: '' },
]

export const DNS_PRESETS: Array<{ id: DnsPreset, label: string, servers: string }> = [
  { id: 'cloudflare', label: 'Cloudflare', servers: '1.1.1.1, 1.0.0.1' },
  { id: 'quad9', label: 'Quad9', servers: '9.9.9.9, 149.112.112.112' },
  { id: 'system', label: 'System Default', servers: 'Use carrier or Wi-Fi DNS' },
]

const REGION_KEY = 'vpn.mobile.region'
const SETTINGS_KEY = 'vpn.mobile.settings'
const PAIRING_KEY = 'vpn.mobile.pairing'

export function regionById(id: string | null | undefined): VpnRegion {
  return REGIONS.find(r => r.id === id) ?? REGIONS[0]!
}

export function readRegion(): string {
  try {
    return globalThis.localStorage?.getItem(REGION_KEY) || 'us-west'
  }
  catch {
    return 'us-west'
  }
}

export function writeRegion(id: string): string {
  try {
    globalThis.localStorage?.setItem(REGION_KEY, id)
  }
  catch {}
  return id
}

export function readSettings(): VpnMobileSettings {
  try {
    const raw = globalThis.localStorage?.getItem(SETTINGS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        dns: parsed.dns === 'quad9' || parsed.dns === 'system' ? parsed.dns : 'cloudflare',
        allowLan: parsed.allowLan !== false,
        autoConnect: Boolean(parsed.autoConnect),
      }
    }
  }
  catch {}
  return { dns: 'cloudflare', allowLan: true, autoConnect: false }
}

export function writeSettings(patch: Partial<VpnMobileSettings>): VpnMobileSettings {
  const next = { ...readSettings(), ...patch }
  try {
    globalThis.localStorage?.setItem(SETTINGS_KEY, JSON.stringify(next))
  }
  catch {}
  return next
}

export function readPairing(): VpnPairing | null {
  try {
    const raw = globalThis.localStorage?.getItem(PAIRING_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.coordinator === 'string') return parsed
  }
  catch {}
  return null
}

export function forgetPairing(): void {
  try {
    globalThis.localStorage?.removeItem(PAIRING_KEY)
  }
  catch {}
  sendNativeTunnelRequest({ action: 'forget-pairing' })
}

export function applyPairingUrl(rawUrl: string): { ok: boolean, message: string, region?: string } | null {
  if (!rawUrl || (!rawUrl.startsWith('vpn://') && !rawUrl.startsWith('buddyvpn://'))) return null
  try {
    const parsed = new URL(rawUrl)
    const coordinator = parsed.searchParams.get('coordinator') || parsed.searchParams.get('host') || parsed.hostname
    const region = parsed.searchParams.get('region') || readRegion()
    const authKey = parsed.searchParams.get('authKey') || parsed.searchParams.get('key') || undefined
    const exitKey = parsed.searchParams.get('exitKey') || parsed.searchParams.get('exit') || undefined
    if (!coordinator) return { ok: false, message: 'Pairing code did not include a coordinator address.' }
    const pairing: VpnPairing = { coordinator, region, authKey, exitKey, pairedAt: new Date().toISOString() }
    try {
      globalThis.localStorage?.setItem(PAIRING_KEY, JSON.stringify(pairing))
    }
    catch {}
    writeRegion(region)
    return { ok: true, message: `Paired with ${coordinator} (${regionById(region).city})`, region }
  }
  catch {
    return { ok: false, message: 'Could not read that pairing link.' }
  }
}

const REQUEST_STORAGE_KEY = 'vpn.request'
const STATUS_SNAPSHOT_NAME = 'vpn-status'

function dnsAddressesForPreset(preset: DnsPreset): string[] {
  if (preset === 'cloudflare') return ['1.1.1.1', '1.0.0.1']
  if (preset === 'quad9') return ['9.9.9.9', '149.112.112.112']
  return []
}

function makeNonce(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function hasNativeTunnelBridge(): boolean {
  try {
    const craft = (globalThis as any).craft
    return Boolean(craft?.storage?.set)
  }
  catch {
    return false
  }
}

export function sendNativeTunnelRequest(payload: Record<string, unknown>): boolean {
  try {
    const craft = (globalThis as any).craft
    if (!craft?.storage?.set) return false
    const frame = JSON.stringify({ nonce: makeNonce(), ...payload })
    craft.storage.set(REQUEST_STORAGE_KEY, frame)
    return true
  }
  catch {
    return false
  }
}

export function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

export function triggerHaptic(kind: 'selection' | 'light' | 'medium' = 'selection'): void {
  try {
    const craft = (globalThis as any).craft
    if (!craft?.haptics) return
    if (kind === 'selection') craft.haptics.selection?.()
    else craft.haptics.impact?.(kind)
  }
  catch {}
}

class MobileVpnController {
  private snap: VpnSnapshot = { phase: 'idle', region: readRegion(), uptimeSeconds: 0, deviceKey: null, coordinator: null, error: null }
  private connectedSinceMs: number | null = null
  private listeners = new Set<(s: VpnSnapshot) => void>()
  private tickTimer: ReturnType<typeof setInterval> | null = null
  private nativeSubscribed = false

  private ensureNativeSubscription(): void {
    if (this.nativeSubscribed) return
    try {
      const craft = (globalThis as any).craft
      const onStatus = (raw: unknown) => {
        try {
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
          if (!parsed || typeof parsed !== 'object') return
          const data = parsed as Record<string, unknown>
          const phase = data.phase === 'connecting' || data.phase === 'connected' || data.phase === 'disconnecting' ? data.phase : 'idle'
          const since = typeof data.since === 'number' && Number.isFinite(data.since) ? data.since : null
          this.connectedSinceMs = phase === 'connected' ? (since ?? this.connectedSinceMs ?? Date.now()) : null
          this.snap = {
            phase,
            region: typeof data.region === 'string' && data.region ? data.region : this.snap.region,
            uptimeSeconds: this.connectedSinceMs ? Math.max(0, Math.floor((Date.now() - this.connectedSinceMs) / 1000)) : 0,
            deviceKey: typeof data.deviceKey === 'string' ? data.deviceKey : null,
            coordinator: typeof data.coordinator === 'string' ? data.coordinator : null,
            error: typeof data.error === 'string' && data.error ? data.error : null,
          }
          if (phase === 'connected') this.startClock()
          else this.stopClock()
          this.emit()
        }
        catch {}
      }
      if (craft?.snapshots?.subscribe) {
        craft.snapshots.subscribe(STATUS_SNAPSHOT_NAME, onStatus)
        this.nativeSubscribed = true
      }
      if (craft?.snapshots?.read) {
        void Promise.resolve(craft.snapshots.read(STATUS_SNAPSHOT_NAME)).then((val: unknown) => val && onStatus(val))
      }
    }
    catch {}
  }

  private startClock(): void {
    if (this.tickTimer) return
    this.tickTimer = setInterval(() => {
      if (this.snap.phase === 'connected') {
        const uptime = this.connectedSinceMs
          ? Math.max(0, Math.floor((Date.now() - this.connectedSinceMs) / 1000))
          : this.snap.uptimeSeconds + 1
        this.snap = { ...this.snap, uptimeSeconds: uptime }
        this.emit()
      }
    }, 1000)
  }

  private stopClock(): void {
    if (this.tickTimer) {
      clearInterval(this.tickTimer)
      this.tickTimer = null
    }
  }

  snapshot(): VpnSnapshot {
    return { ...this.snap }
  }

  subscribe(fn: (s: VpnSnapshot) => void): () => void {
    this.ensureNativeSubscription()
    this.listeners.add(fn)
    fn(this.snapshot())
    return () => { this.listeners.delete(fn) }
  }

  private emit(): void {
    const copy = this.snapshot()
    for (const fn of this.listeners) fn(copy)
  }

  connect(regionId: string): void {
    this.ensureNativeSubscription()
    const target = regionById(regionId)
    if (!target.exitIp) {
      this.snap = { ...this.snap, phase: 'idle', error: `No exit server deployed in ${target.city} yet.` }
      this.emit()
      return
    }
    const settings = readSettings()
    const pairing = readPairing()
    this.snap = { ...this.snap, phase: 'connecting', region: target.id, uptimeSeconds: 0, error: null }
    this.emit()

    const sent = sendNativeTunnelRequest({
      action: 'connect',
      region: target.id,
      exitIp: target.exitIp,
      dns: dnsAddressesForPreset(settings.dns),
      allowLan: settings.allowLan,
      ...(pairing?.coordinator ? { coordinatorUrl: pairing.coordinator } : {}),
      ...(pairing?.authKey ? { authKey: pairing.authKey } : {}),
      ...(pairing?.exitKey ? { exitKey: pairing.exitKey } : {}),
    })
    if (sent) return

    // Non-native preview fallback (desktop browser / simulator without NetworkExtension)
    setTimeout(() => {
      this.connectedSinceMs = Date.now()
      this.snap = { ...this.snap, phase: 'connected', region: target.id, uptimeSeconds: 0, error: null }
      this.emit()
      this.startClock()
    }, 350)
  }

  disconnect(): void {
    this.stopClock()
    this.connectedSinceMs = null
    this.snap = { ...this.snap, phase: 'disconnecting', error: null }
    this.emit()
    if (sendNativeTunnelRequest({ action: 'disconnect' })) return
    setTimeout(() => {
      this.snap = { ...this.snap, phase: 'idle', region: readRegion(), uptimeSeconds: 0, error: null }
      this.emit()
    }, 200)
  }
}

export const mobileVpn = new MobileVpnController()

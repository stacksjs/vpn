import { afterEach, describe, expect, it } from 'bun:test'
import { applyPairingUrl, forgetPairing, mobileVpn, readPairing } from '../resources/native/mobile/vpn-client'

describe('VPN mobile native TunnelControl bridge', () => {
  const originalCraft = (globalThis as any).craft
  const originalStorage = (globalThis as any).localStorage

  afterEach(() => {
    ;(globalThis as any).craft = originalCraft
    ;(globalThis as any).localStorage = originalStorage
  })

  it('sends connect/disconnect/forget-pairing frames over craft.storage vpn.request and reads vpn-status snapshots', () => {
    const store = new Map<string, string>()
    ;(globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    }

    const calls: Array<{ key: string, value: string }> = []
    let statusCb: ((raw: string) => void) | null = null
    ;(globalThis as any).craft = {
      storage: {
        set: (key: string, value: string) => { calls.push({ key, value }) },
      },
      snapshots: {
        subscribe: (_name: string, fn: (raw: string) => void) => { statusCb = fn },
        read: async () => null,
      },
    }

    const paired = applyPairingUrl('vpn://pair?coordinator=wss%3A%2F%2Fvpn.localtunnel.dev%2Fcoord&region=us-west&authKey=secret123&exitKey=exitpub')
    expect(paired?.ok).toBe(true)
    expect(readPairing()?.authKey).toBe('secret123')
    expect(readPairing()?.exitKey).toBe('exitpub')

    const stop = mobileVpn.subscribe(() => {})
    mobileVpn.connect('us-west')
    expect(calls.length).toBe(1)
    expect(calls[0]!.key).toBe('vpn.request')
    const req = JSON.parse(calls[0]!.value)
    expect(req.action).toBe('connect')
    expect(req.region).toBe('us-west')
    expect(req.exitIp).toBe('5.78.108.151')
    expect(req.coordinatorUrl).toBe('wss://vpn.localtunnel.dev/coord')
    expect(req.authKey).toBe('secret123')
    expect(req.exitKey).toBe('exitpub')
    expect(Array.isArray(req.dns)).toBe(true)

    // Simulate TunnelControl.swift publishing connected snapshot
    statusCb?.(JSON.stringify({
      phase: 'connected',
      region: 'us-west',
      exitIp: '5.78.108.151',
      coordinator: 'joined',
      deviceKey: 'pubkey-abc',
      since: Date.now() - 5000,
      error: null,
    }))
    expect(mobileVpn.snapshot().phase).toBe('connected')
    expect(mobileVpn.snapshot().coordinator).toBe('joined')
    expect(mobileVpn.snapshot().uptimeSeconds).toBeGreaterThanOrEqual(4)

    mobileVpn.disconnect()
    expect(JSON.parse(calls[1]!.value).action).toBe('disconnect')

    forgetPairing()
    expect(JSON.parse(calls[2]!.value).action).toBe('forget-pairing')
    stop()
  })
})

import { afterAll, describe, expect, it } from 'bun:test'
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'
import { loadStxConfig, renderTemplate } from '@stacksjs/stx'

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-app-test-'))
process.env.BUDDYVPN_SUPPORT_DIR = tmpDir

afterAll(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

describe('VPN Stacks app', () => {
  it('reads VPN status and updates settings via ts-vpn/desktop', async () => {
    const { getSettingsPayload, getVpnStatus, updateVpnSettings } = await import('../app/Support/vpn-service')
    const status = getVpnStatus(false)
    expect(status.success).toBe(true)
    expect(Array.isArray(status.regions)).toBe(true)

    const updated = updateVpnSettings({ allowLan: true, showLocation: false, dns: 'cloudflare' })
    expect(updated.success).toBe(true)
    const settings = (getSettingsPayload().settings as Record<string, unknown>)
    expect(settings.allowLan).toBe(true)
    expect(settings.showLocation).toBe(false)
    expect(settings.dns).toBe('cloudflare')
  })

  it('renders STX desktop app and landing page with plain VPN labels', async () => {
    const root = path.resolve(import.meta.dir, '..')
    const cfg = await loadStxConfig(root)
    const appHtml = await renderTemplate(path.join(root, 'resources/views/app.stx'), {
      injectCSS: true,
      processClientScripts: true,
      options: { ...cfg, componentsDir: path.join(root, 'resources/components') },
    })
    expect(appHtml).toContain('Exit Locations')
    expect(appHtml).toContain('Mobile Pairing')
    expect(appHtml).toContain('i-f7-shield-lefthalf-fill')
    expect(appHtml).toContain('mac-switch')
    expect(appHtml).not.toContain('WireGuard VPN')
  })
})

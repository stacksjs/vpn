import type { CloudConfig as TsCloudConfig } from '@stacksjs/ts-cloud'
import type { CloudConfig } from '@stacksjs/types'

const SHARED_DATABASE = '/var/www/vpn-shared/database/stacks.sqlite'
const EXCLUDE = ['build', '.claude', '.env.prod', '.env.keys', 'storage/framework/mobile', 'storage/logs', 'storage/app']

export const tsCloud: TsCloudConfig = {
  project: {
    name: 'VPN',
    slug: 'vpn',
    region: 'us-east-1',
  },

  stateDir: 'storage/cloud',

  cloud: {
    provider: 'hetzner',
    attachTo: 'stacks',
  },

  mode: 'server',

  environments: {
    production: {
      type: 'production',
      deployBranch: 'main',
      domain: 'vpn.localtunnel.dev',
      variables: {
        APP_ENV: 'production',
        NODE_ENV: 'production',
        LOG_LEVEL: 'info',
      },
    },
  },

  sites: {
    main: {
      root: '.',
      exclude: EXCLUDE,
      path: '/',
      domain: 'vpn.localtunnel.dev',
      start: 'bun node_modules/@stacksjs/buddy/dist/cli.js serve --port 3520',
      port: 3520,
      healthCheck: { path: '/' },
      preStart: [
        'bun install --frozen-lockfile',
        'mkdir -p /var/www/vpn-shared/database',
      ],
      env: {
        PORT: '3520',
        APP_ENV: 'production',
        NODE_ENV: 'production',
        APP_URL: 'https://vpn.localtunnel.dev',
        API_URL: 'http://127.0.0.1:3521',
        PORT_API: '3521',
        DB_CONNECTION: 'sqlite',
        DB_DATABASE_PATH: SHARED_DATABASE,
      },
    },

    api: {
      root: '.',
      exclude: EXCLUDE,
      start: 'bun storage/framework/runtime/production/api.js',
      port: 3521,
      healthCheck: { path: '/api/health' },
      preStart: [
        'bun install --frozen-lockfile',
        'mkdir -p storage/framework/runtime/production /var/www/vpn-shared/database',
        'bun build --production --target=bun --packages=external node_modules/@stacksjs/actions/dist/serve/api.js --outfile storage/framework/runtime/production/api.js',
      ],
      env: {
        PORT: '3521',
        HOST: '127.0.0.1',
        APP_ENV: 'production',
        NODE_ENV: 'production',
        APP_URL: 'https://vpn.localtunnel.dev',
        DB_CONNECTION: 'sqlite',
        DB_DATABASE_PATH: SHARED_DATABASE,
      },
    },
  },

  infrastructure: {
    dns: {
      provider: 'porkbun',
      domain: 'localtunnel.dev',
    },
  },
}

const config: CloudConfig = {}

export default config

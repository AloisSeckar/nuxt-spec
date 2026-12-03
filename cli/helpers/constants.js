import { readFileSync } from 'node:fs'

/** Current `nuxt-spec` version (derived from `package.json`). */
export const SPEC_VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

/** URL to the current tag in the GitHub repository, used to fetch template files in CLI scripts. */
export const SPEC_URL = `https://raw.githubusercontent.com/AloisSeckar/nuxt-spec/refs/tags/v${SPEC_VERSION}`

/** Current Playwright version for usage in CLI scripts. */
export const PLAYWRIGHT_VERSION = '1.65.2'

/** Playwright container image pinned by digest (must match `PLAYWRIGHT_VERSION`) for usage in CLI scripts. */
export const PLAYWRIGHT_IMAGE = 'mcr.microsoft.com/playwright@sha256:8f1abdf2c107803994031a9e15192ff02442ac4a37897712e8e88b7e35a4d6c3'

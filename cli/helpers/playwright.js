import { PLAYWRIGHT_VERSION, PLAYWRIGHT_IMAGE } from './constants.js'

// matches the Playwright image reference, either tag-based or digest-pinned
const PLAYWRIGHT_CURRENT_COMMENT_REGEX = /(# current: v)\d+\.\d+\.\d+(-jammy)/g
const PLAYWRIGHT_IMAGE_REGEX = /mcr\.microsoft\.com\/playwright(?::v\d+\.\d+\.\d+-jammy|@sha256:[0-9a-f]{64})/g

/**
 * Fills Playwright placeholders in a downloaded CI template.
 *
 * @param {string} content - Template content with `__PLAYWRIGHT_VERSION__` and `__PLAYWRIGHT_IMAGE__` placeholders.
 * @returns {string} Content with the placeholders replaced.
 */
export function fillPlaywrightPlaceholders(content) {
  return content
    .replaceAll('__PLAYWRIGHT_VERSION__', PLAYWRIGHT_VERSION)
    .replaceAll('__PLAYWRIGHT_IMAGE__', PLAYWRIGHT_IMAGE)
}

/**
 * Bumps the Playwright image reference and the `# current:` comment in an already scaffolded CI file.
 *
 * @param {string} content - Content of an existing CI file.
 * @returns {string} Content with the image reference bumped to the current Playwright version.
 */
export function bumpPlaywrightImage(content) {
  return content
    .replaceAll(PLAYWRIGHT_CURRENT_COMMENT_REGEX, `$1${PLAYWRIGHT_VERSION}$2`)
    .replaceAll(PLAYWRIGHT_IMAGE_REGEX, PLAYWRIGHT_IMAGE)
}

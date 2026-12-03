#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'node:fs'
import {
  hasJsonKey, pathExists, promptUser, showMessage, showSuccess,
} from 'elrh-cosca'
import { CI_TEMPLATES } from './ci.js'
import { CommandType, getCmd, runCmd } from '../helpers/commands.js'
import { SPEC_VERSION, PLAYWRIGHT_VERSION, PLAYWRIGHT_IMAGE } from '../helpers/constants.js'

// for automated image patching in CI workflow files (both tag-based and digest-pinned references)
const PLAYWRIGHT_CURRENT_COMMENT_REGEX = /(# current: v)\d+\.\d+\.\d+(-jammy)/g
const PLAYWRIGHT_IMAGE_REGEX = /mcr\.microsoft\.com\/playwright(?::v\d+\.\d+\.\d+-jammy|@sha256:[0-9a-f]{64})/g

/**
 * CLI tool to update existing `nuxt-spec` installation.
 *
 * @param {boolean} autoRun - Whether to run the update automatically without any prompts (defaults to false).
 * @param {string} [packageManager] - Package manager to be used (`npm`, `pnpm`, `yarn`, `bun` or `deno`).
 */
export async function specUpdate(autoRun = false, packageManager) {
  showSuccess('NUXT SPEC UPDATE')
  showMessage('This CLI tool will help you update Nuxt Spec in your project.\nRefer to the documentation for more information.')

  // fail fast if there is nothing to update
  const isInstalled = hasJsonKey({ targetPath: 'package.json', jsonKey: `dependencies.nuxt-spec` })
    || hasJsonKey({ targetPath: 'package.json', jsonKey: `devDependencies.nuxt-spec` })
  if (!isInstalled) {
    console.error(`[Nuxt Spec] 'nuxt-spec' was not found in your 'package.json'. Run the 'setup' command first.`)
    process.exit(1)
  }

  const isAutoRun = autoRun || await promptUser({ question: '[Nuxt Spec] Do you want to update everything automatically (no more prompts)?' })

  // 1) run 'update nuxt-spec'
  const updateCmd = getCmd(packageManager, CommandType.UPDATE_SPEC)
  const runUpdate = isAutoRun || await promptUser({ question: `[Nuxt Spec] This will bump 'nuxt-spec' to version '${SPEC_VERSION}' by running \`${updateCmd}\`. Continue?` })
  if (runUpdate) {
    try {
      showMessage({ message: `Running \`${updateCmd}\`...`, color: 'blue' })
      runCmd(updateCmd)
    } catch (error) {
      console.error(`[Nuxt Spec] Error running \`${updateCmd}\`:\n`, error.message)
    }
  }

  // 2) run 'nuxt prepare'
  const prepareCmd = getCmd(packageManager, CommandType.NUXT_PREPARE)
  const runPrepare = isAutoRun || await promptUser({ question: `[Nuxt Spec] Nuxt types and auto-imports should be regenerated after the update. Do you want to run \`${prepareCmd}\` now?` })
  if (runPrepare) {
    try {
      showMessage({ message: `Running \`${prepareCmd}\`...`, color: 'blue' })
      runCmd(prepareCmd)
    } catch (error) {
      console.error(`[Nuxt Spec] Error running \`${prepareCmd}\`:\n`, error.message)
    }
  }

  // 3) run 'playwright install'
  const playwrightUpdateCmd = getCmd(packageManager, CommandType.PLAYWRIGHT_INSTALL)
  const runPlaywrightUpdate = isAutoRun || await promptUser({ question: `[Nuxt Spec] Playwright browser runtimes might need to be updated for e2e tests. Do you want to run \`${playwrightUpdateCmd}\` now?` })
  if (runPlaywrightUpdate) {
    try {
      showMessage({ message: `Running \`${playwrightUpdateCmd}\`...`, color: 'blue' })
      runCmd(playwrightUpdateCmd)
    } catch (error) {
      console.error(`[Nuxt Spec] Error running \`${playwrightUpdateCmd}\`:\n`, error.message)
    }
  }

  // 4) bump Playwright container image in CI workflow files
  const outdatedCiFiles = []
  const ciFiles = Object.values(CI_TEMPLATES).flat()
    .map(({ targetPath }) => targetPath)
    .filter(targetPath => pathExists({ targetPath: targetPath }))
  for (const targetPath of ciFiles) {
    try {
      const content = readFileSync(targetPath, 'utf8')
      const bumped = content
        .replace(PLAYWRIGHT_CURRENT_COMMENT_REGEX, `$1${PLAYWRIGHT_VERSION}$2`)
        .replace(PLAYWRIGHT_IMAGE_REGEX, PLAYWRIGHT_IMAGE)
      if (bumped === content) {
        continue
      }
      const runBump = isAutoRun || await promptUser({ question: `[Nuxt Spec] This will bump the Playwright container image in '${targetPath}' to version '${PLAYWRIGHT_VERSION}'. Continue?` })
      if (runBump) {
        writeFileSync(targetPath, bumped)
        showMessage({ message: `Playwright container image in '${targetPath}' bumped to version '${PLAYWRIGHT_VERSION}' (${PLAYWRIGHT_IMAGE}).`, color: 'blue' })
      } else {
        outdatedCiFiles.push(targetPath)
      }
    } catch (error) {
      console.error(`[Nuxt Spec] Error bumping Playwright container image in '${targetPath}':\n`, error.message)
    }
  }

  // 5) inform user
  showSuccess('NUXT SPEC UPDATE COMPLETE')
  if (!runUpdate) {
    showMessage(`Run \`${updateCmd}\` to update 'nuxt-spec'.`)
  }
  if (!runPrepare) {
    showMessage(`Run \`${prepareCmd}\` to regenerate the Nuxt types and auto-imports.`)
  }
  if (!runPlaywrightUpdate) {
    showMessage(`Run \`${playwrightUpdateCmd}\` to update the Playwright browser runtimes for e2e tests.`)
  }
  for (const targetPath of outdatedCiFiles) {
    showMessage(`Bump the Playwright container image in '${targetPath}' to '${PLAYWRIGHT_IMAGE}' to match the \`playwright\` dependency.`)
  }
}

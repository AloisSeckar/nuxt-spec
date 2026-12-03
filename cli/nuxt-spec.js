#!/usr/bin/env node

import { showDebug, showError, showMessage, showWarning } from 'elrh-cosca'
import { CommandType, getCmd, resolvePackageManager } from './helpers/commands.js'
import { SPEC_VERSION } from './helpers/constants.js'

/**
 * CLI tool to scaffold necessary adjustments in project folder.
 *
 * Allows `setup`, `update` or `ci` to be passed as parameter.
 *
 * `ci` requires the target Git host (`github` or `gitlab`) as the next parameter,
 * the remaining optional parameters are shifted by one position (package manager is not used yet).
 *
 * Next (optional) parameter might be a boolean to indicate auto mode
 * (no prompts, force = true) or manual mode (with prompts, force = false).
 *
 * Next (optional) parameter allows explicitly passing the package manager
 * (`npm`, `pnpm`, `yarn`, `bun` or `deno`), bypassing auto-detection.
 */

const args = process.argv.slice(2);

(async () => {
  let status = 0
  try {
    showMessage({ message: '========================================', color: 'yellow' })
    showMessage({ message: `NUXT SPEC CLI v${SPEC_VERSION}`, color: 'magenta', linesBefore: 0 })

    const command = args[0]
    const host = command === 'ci' ? args[1] : undefined
    const [autoRunArg, packageManagerArg] = args.slice(command === 'ci' ? 2 : 1)
    const packageManager = resolvePackageManager(packageManagerArg)
    // CLI args are always strings, so 'false' must be parsed explicitly rather than treated as truthy
    const autoRun = autoRunArg === 'true'
    switch (command) {
      case 'setup':
        await (await import('./commands/setup.js')).specSetup(autoRun, packageManager)
        break
      case 'update':
        await (await import('./commands/update.js')).specUpdate(autoRun, packageManager)
        break
      case 'ci':
        await (await import('./commands/ci.js')).specCi(host, autoRun)
        break
      default: {
        const cliCmd = getCmd(packageManager, CommandType.CLI)
        showWarning(`[Nuxt Spec] Usage:\n - \`${cliCmd} setup [true|false] [npm|pnpm|yarn|bun|deno]\`\n - \`${cliCmd} update [true|false] [npm|pnpm|yarn|bun|deno]\`\n - \`${cliCmd} ci <github|gitlab> [true|false]\``)
        status = 1
      }
    }

    showMessage({ message: `NUXT SPEC CLI v${SPEC_VERSION} FINISHED`, color: 'magenta' })
    showMessage({ message: '========================================', color: 'yellow', linesBefore: 0 })
  } catch (error) {
    showError(`[Nuxt Spec] CLI failed: ${error.message}`)
    showDebug({ message: error.stack, linesBefore: 0 })
    status = 1
  }
  process.exit(status)
})()

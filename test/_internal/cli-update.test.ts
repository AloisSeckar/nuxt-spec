import { writeFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { hasJsonKey, pathExists, promptUser } from 'elrh-cosca'
import { specUpdate } from '../../cli/commands/update.js'
import { CommandType, getCmd, runCmd } from '../../cli/helpers/commands.js'
import {
  PLAYWRIGHT_IMAGE,
  PLAYWRIGHT_VERSION,
} from '../../cli/helpers/constants.js'

const { ciFileContents } = vi.hoisted(() => ({
  ciFileContents: {} as Record<string, string>,
}))

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>()

  return {
    ...actual,
    readFileSync: vi.fn((path, encoding) => {
      const filePath = String(path)

      if (Object.hasOwn(ciFileContents, filePath)) {
        return ciFileContents[filePath]
      }

      return actual.readFileSync(path, encoding as BufferEncoding)
    }),
    writeFileSync: vi.fn(),
  }
})

vi.mock('elrh-cosca', async importOriginal => ({
  ...(await importOriginal<typeof import('elrh-cosca')>()),
  hasJsonKey: vi.fn(),
  pathExists: vi.fn(),
  promptUser: vi.fn(async () => false),
  showMessage: vi.fn(),
  showSuccess: vi.fn(),
}))

vi.mock('../../cli/helpers/commands.js', async importOriginal => ({
  ...(await importOriginal<typeof import('../../cli/helpers/commands.js')>()),
  runCmd: vi.fn(),
}))

describe('Test `specUpdate`', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(hasJsonKey).mockReturnValue(true)
    vi.mocked(pathExists).mockReturnValue(false)
    vi.mocked(promptUser).mockResolvedValue(false)

    for (const key of Object.keys(ciFileContents)) {
      Reflect.deleteProperty(ciFileContents, key)
    }
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('should stop when nuxt-spec is not installed', async () => {
    vi.mocked(hasJsonKey).mockReturnValue(false)

    vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit: 1')
    }) as never)

    await expect(specUpdate(true, 'pnpm')).rejects.toThrow('process.exit: 1')

    expect(runCmd).not.toHaveBeenCalled()
  })

  test('should run all update commands in auto-run mode', async () => {
    await specUpdate(true, 'pnpm')

    expect(runCmd).toHaveBeenNthCalledWith(
      1,
      getCmd('pnpm', CommandType.UPDATE_SPEC),
    )
    expect(runCmd).toHaveBeenNthCalledWith(
      2,
      getCmd('pnpm', CommandType.NUXT_PREPARE),
    )
    expect(runCmd).toHaveBeenNthCalledWith(
      3,
      getCmd('pnpm', CommandType.PLAYWRIGHT_INSTALL),
    )
    expect(runCmd).toHaveBeenCalledTimes(3)
  })

  test('should update an outdated Playwright image in a GitHub CI file', async () => {
    const targetPath = '.github/workflows/ci-test-verify.yml'

    ciFileContents[targetPath] = [
      '# current: v1.0.0-jammy',
      'image: mcr.microsoft.com/playwright:v1.0.0-jammy',
    ].join('\n')

    vi.mocked(pathExists).mockImplementation(
      ({ targetPath: path }) => path === targetPath,
    )

    await specUpdate(true, 'pnpm')

    expect(writeFileSync).toHaveBeenCalledWith(
      targetPath,
      [
        `# current: v${PLAYWRIGHT_VERSION}-jammy`,
        `image: ${PLAYWRIGHT_IMAGE}`,
      ].join('\n'),
    )
  })

  test('should not rewrite a CI file that is already up to date', async () => {
    const targetPath = '.github/workflows/ci-test-verify.yml'

    ciFileContents[targetPath] = [
      `# current: v${PLAYWRIGHT_VERSION}-jammy`,
      `image: ${PLAYWRIGHT_IMAGE}`,
    ].join('\n')

    vi.mocked(pathExists).mockImplementation(
      ({ targetPath: path }) => path === targetPath,
    )

    await specUpdate(true, 'pnpm')

    expect(writeFileSync).not.toHaveBeenCalled()
  })

  test('should update an outdated GitLab CI image', async () => {
    const targetPath = '.gitlab/ci/ci-test-verify.yml'

    ciFileContents[targetPath] = [
      '# current: v1.0.0-jammy',
      'image: mcr.microsoft.com/playwright:v1.0.0-jammy',
    ].join('\n')

    vi.mocked(pathExists).mockImplementation(
      ({ targetPath: path }) => path === targetPath,
    )

    await specUpdate(true, 'pnpm')

    expect(writeFileSync).toHaveBeenCalledWith(
      targetPath,
      [
        `# current: v${PLAYWRIGHT_VERSION}-jammy`,
        `image: ${PLAYWRIGHT_IMAGE}`,
      ].join('\n'),
    )
  })

  test('should keep an outdated CI file when the user declines', async () => {
    const targetPath = '.github/workflows/ci-test-verify.yml'

    ciFileContents[targetPath] = [
      '# current: v1.0.0-jammy',
      'image: mcr.microsoft.com/playwright:v1.0.0-jammy',
    ].join('\n')

    vi.mocked(pathExists).mockImplementation(
      ({ targetPath: path }) => path === targetPath,
    )

    vi.mocked(promptUser).mockResolvedValue(false)

    await specUpdate(false, 'pnpm')

    expect(writeFileSync).not.toHaveBeenCalled()
  })
})

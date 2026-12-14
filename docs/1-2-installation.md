# Installation

## Requirements

Nuxt Spec requires Node.js `>=22.13.0`. Its CLI uses `elrh-cosca`, which relies on the `styleText` function to color terminal output. Node.js 22.13.0 is the minimum version that supports this function.

## From CLI

Nuxt Spec comes with a lightweight CLI tool `nuxt-spec-cli` that can help you:

- wire up the package into your project or scaffold a brand new one
- scaffold the default `vitest.config.ts` (see [configuration](2-1-configuration.html) section)
- add some test-related shorthands in your `package.json` (see [running tests](#running-tests) section)
- create demo test files in the proposed file structure
- add `nuxt-spec`-related entries to your `.gitignore`
- generate the Nuxt types and auto-imports (via `nuxt prepare`) so the project is ready to use
- install the Playwright browser runtimes needed to run the e2e tests

To use it, just run the CLI script in your terminal:

::: code-group

```sh [pnpm]
pnpx nuxt-spec-cli setup
```

```sh [npm]
npx nuxt-spec-cli setup
```

```sh [yarn]
yarn dlx nuxt-spec-cli setup
```

```sh [bun]
bunx nuxt-spec-cli setup
```

```sh [deno]
deno run -A npm:nuxt-spec-cli setup
```

:::

> TIP: You can run the CLI tool in an existing Nuxt project or even in a completely empty folder. In an empty folder, the CLI tool first scaffolds a new Nuxt project using the official `create nuxt` command with the `minimal` template, so you can start a new project with Nuxt Spec from scratch. If `package.json` and/or Nuxt config file is missing in a non-empty folder, the CLI tool creates minimal defaults.

First, the CLI tool will ask you whether you want to do the setup automatically. If you choose `y`es, it will perform all the steps for you. If you choose `n`o, it will guide you through the manual setup step-by-step (see [manual setup](#manual-setup) section).

The CLI tool can also scaffold CI workflows for GitHub or GitLab via the separate `ci` command. See [CI integration](2-3-ci.html) for details.

### Manual setup

> **TIP:** If you already ran the automated setup, you can skip this section.

If you don't want to use the CLI tool, or you want to understand its flow better, here are detailed explanations of the required/recommended steps:

**1)** Add the following dependency to your `package.json`:

```json [package.json]
  "nuxt-spec": "0.4.3"
```

> Nuxt Spec CLI setup will create a default `package.json` if it doesn't exist yet.

It is also advised to remove all explicit `nuxt`, `vue`, and `vue-router` dependencies, if present. The `nuxt-spec` layer includes all of them, and there might be version clashes if they are defined in both places.

**2)** Add the following section to your Nuxt config file (`nuxt.config.ts` or its `.js`, `.mjs`, `.mts` or `.cjs` variant):

```ts [nuxt.config.ts]
extends: [
  'nuxt-spec'
]
```

> Nuxt Spec CLI setup will alter your existing Nuxt config file regardless of its extension, or create a default `nuxt.config.ts` if none exists yet.

**3)** If `pnpm` is used, add a `pnpm-workspace.yaml` file with the following content (if you don't have it yet):

```yaml [pnpm-workspace.yaml]
shamefullyHoist: true
```

This will ensure the dependencies will be pulled into your project without having to explicitly define them in your `package.json` file.

**4)** Add a `vitest.config.ts` file with the following content (if you don't have it yet):

```ts [vitest.config.ts]
import { loadVitestConfig } from 'nuxt-spec/config'

export default loadVitestConfig({
  // your custom config here
})
```

This is a wrapper around the native Vitest config, allowing you to merge your custom configs with `nuxt-spec` defaults. See [configuration](2-1-configuration.html) section for more info.

**5)** Add a `.nuxtrc` file with the following content (if you don't have it yet):

```text [.nuxtrc]
setups.@nuxt/test-utils="4.4.0"
```

Nuxt will auto-generate the file anyway if you do not create it.

**6)** (Optional) Add the following scripts to your `package.json`:

```json [package.json]
"scripts": {
  "test": "vitest run",
  "test-u": "vitest run -u",
  "test-c": "vitest run --coverage",
  "test-i": "vitest"
}
```

Those are just shorthands for running tests which you may or may not want to use.

**7)** (Optional) Set up the file structure for tests as follows:

```text
test/
├── browser/
│   └── vitest-browser.test.ts
├── e2e/
│   └── nuxt-e2e.test.ts
│   └── nuxt-visual.test.ts
├── nuxt/
│   └── nuxt-unit.test.ts
└── unit/
    └── vitest-unit.test.ts
```

You can use sample files from the [project repository](https://github.com/AloisSeckar/nuxt-spec/tree/v0.4.3/test).

The structure matches the default [configuration](2-1-configuration.html) of `nuxt-spec`.

**8)** Add the following entries to your `.gitignore`:

```sh [.gitignore]
# vitest output folder
.vitest

# vitest coverage output folder
coverage

# nuxt-spec screenshots folder
__current__

# nuxt-spec HTML test reports folder
__reports__
```

Those folders contain files generated during test runs that are not necessary to be committed.

**9)** Install the dependencies:

It is advised to remove `node_modules` and delete the lock file first to avoid resolution issues.

Then proceed with a fresh installation:

::: code-group

```sh [pnpm]
pnpm install
```

```sh [npm]
npm install
```

```sh [yarn]
yarn install
```

```sh [bun]
bun install
```

```sh [deno]
deno install
```

:::

**10)** Run the Nuxt preparation step to generate the required types and auto-imports:

::: code-group

```sh [pnpm]
pnpm exec nuxt prepare
```

```sh [npm]
npx nuxt prepare
```

```sh [yarn]
yarn nuxt prepare
```

```sh [bun]
bunx nuxt prepare
```

```sh [deno]
deno run -A npm:nuxt prepare
```

:::

This is required so all auto-generated files are emitted and all the features and type inference work properly.

**11)** If you're prompted (for the first time when installing on a new machine, or after a version update), install the headless browser runtimes locally:

::: code-group

```sh [pnpm]
pnpm exec playwright install
```

```sh [npm]
npx playwright install
```

```sh [yarn]
yarn playwright install
```

```sh [bun]
bunx playwright install
```

```sh [deno]
deno run -A npm:playwright install
```

:::

## Updating

If `nuxt-spec` is already installed in your project, you can use the same CLI tool with the `update` command to update the existing installation:

::: code-group

```sh [pnpm]
pnpx nuxt-spec-cli update
```

```sh [npm]
npx nuxt-spec-cli update
```

```sh [yarn]
yarn dlx nuxt-spec-cli update
```

```sh [bun]
bunx nuxt-spec-cli update
```

```sh [deno]
deno run -A npm:nuxt-spec-cli update
```

:::

It works the same way as `setup` - first asking whether to run automatically, then either performing all the steps or asking for confirmation before each one. If `nuxt-spec` is not found in your `package.json`, it will fail and ask you to run `setup` first.

The `update` command will:

- run the package manager's update command to bump `nuxt-spec` to `SPEC_VERSION`
- run the `nuxt prepare` command to regenerate the Nuxt types and auto-imports
- run the `playwright install` command to ensure the Playwright browser runtimes are up to date
- bump the Playwright container image (digest) in CI files scaffolded by the `ci` command (see [CI integration](2-3-ci.html#playwright-version))

## Running tests

Once installed, Vitest automatically discovers all `*.test.ts` and `*.spec.ts` files in the project and becomes capable of running them.

You can use these four optional commands in your `package.json` file in the `"scripts"` section in order to run tests easily:

- `test: vitest run` - runs once and ends
- `test-u: vitest run -u` - runs once and updates snapshots
- `test-c: vitest run --coverage` - runs once and displays [coverage](https://vitest.dev/guide/coverage) report (see [code coverage](2-1-configuration.html#code-coverage))
- `test-i: vitest` - runs and waits in HMR mode for test file changes

Then you can run them from the root of your project:

::: code-group

```sh [pnpm]
pnpm test        # runs once and ends
pnpm test-u      # runs once and updates snapshots
pnpm test-c      # runs once and displays coverage
pnpm test-i      # runs and waits in HMR mode
```

```sh [npm]
npm run test     # runs once and ends
npm run test-u   # runs once and updates snapshots
npm run test-c   # runs once and displays coverage
npm run test-i   # runs and waits in HMR mode
```

```sh [yarn]
yarn test        # runs once and ends
yarn test-u      # runs once and updates snapshots
yarn test-c      # runs once and displays coverage
yarn test-i      # runs and waits in HMR mode
```

```sh [bun]
bun run test     # runs once and ends
bun run test-u   # runs once and updates snapshots
bun run test-c   # runs once and displays coverage
bun run test-i   # runs and waits in HMR mode
```

```sh [deno]
deno task test    # runs once and ends
deno task test-u  # runs once and updates snapshots
deno task test-c  # runs once and displays coverage
deno task test-i  # runs and waits in HMR mode
```

:::

Or you can use the `vitest` command directly with all its parameters. See [Vitest CLI documentation](https://vitest.dev/guide/cli.html) for more info.

## Known issues

There might be situations that cannot be effectively solved on the Nuxt Spec side and require manual action in the target project.

- Currently, there are no known problems.
- Open [an issue](https://github.com/AloisSeckar/nuxt-spec/issues), if you encounter one.

## More info

- Continue to the [configuration](2-1-configuration.html) to see how you can adjust the default settings.
- See [CI integration](2-3-ci.html) to run your tests in GitHub Actions or GitLab CI/CD.
- See the [changelog](3-1-changelog.html) to view the latest changes.
- Visit the [contributing guide](4-1-contributing.html) if you want to help with development.

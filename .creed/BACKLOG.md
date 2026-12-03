# AgentCreed Backlog

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file is used to collect tasks for the project codebase discovered during development (e.g. refactoring, duplicated or unused code, bugs, missing tests, missing or outdated documentation, changes out of the current task scope). Findings about agent instructions belong in `SUGGESTIONS.md`.

This file holds pending tasks only, as a numbered list. Resolved items are deleted, never marked as done. When resolved items are deleted, the remaining items are renumbered.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

1. `docs/4-1-contributing.md` is still incomplete - it now covers working with the CLI, the playground, and publishing, but lacks general contribution rules and guidelines.
2. `CHANGELOG.md` in the repository root is unreachable from `ARCHITECTURE.md` and `README.md` (both link only to the online changelog).
3. `cli/commands/update.js` line 82 passes `color: 'blu'` instead of `color: 'blue'` to `showMessage()`.
4. `cli/commands/setup.js` step 13 (running the sample browser test on first setup to create its reference screenshot) might be removed if <https://github.com/vitest-dev/vitest/issues/11787> is addressed.

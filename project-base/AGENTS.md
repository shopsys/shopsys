# AGENTS.md

Guidance for AI agents working in this **Shopsys Platform project** (a repository created from `shopsys/project-base`). This file carries the always-on rules.

## ⚠️ SCOPE — read first

This file applies **only when this repository is the standalone root of a Shopsys project** — you cloned `shopsys/project-base`, and the `shopsys/*` framework is an installed read-only dependency under `vendor/shopsys/`.

**If a sibling `../packages/` directory and a root `../AGENTS.md` exist one level up, you are inside the `shopsys/shopsys` monorepo, not a project.** Ignore this file and follow the monorepo's root `AGENTS.md` — its rules are the correct ones there and deliberately contradict this file.

## What this repository is

A project built on Shopsys Platform: Symfony/PHP backend (`app/`), Next.js/React storefront (`storefront/`), GraphQL Frontend API between them, PostgreSQL/Redis/Elasticsearch. The framework ships as Composer packages in `vendor/shopsys/` — you **consume and extend** them, you don't author them.

## Always-on rules

- **Never edit `vendor/shopsys/`** — it's read-only reference. Change platform behavior by extending it from `app/` (Entity Extension, service/FormType overrides).
- **Your code conventions:** `final` classes, `private` visibility, typehints and return types everywhere, docblocks for non-obvious types.
- **Reuse first (DRY/KISS):** check `vendor/shopsys/` and `app/src/` for existing functionality before writing new code.
- **Commands run in Docker:** PHP/Composer/Phing and storefront/pnpm run inside containers; git/`make` on the host. Never start/stop containers yourself.
- **After GraphQL changes, run `make generate-schema`** so backend and storefront stay in sync (CI fails if they drift).

## Demo administrator accounts

Demo data (`app/src/DataFixtures/Demo/AdministratorDataFixture.php`) creates these administration accounts, all with the password `admin123`.

**As an AI agent, log in as `supervisor` or `operator`, never as `superadmin` or `admin`.** Those two belong to the people testing on the same environment, and an administrator can be logged in only once at a time — using them would log the person out. Pick the account by the role you need, so permission-dependent behavior is tested with the right one.

| Username     | Access                  | Who uses it | Use it for                                                         |
| ------------ | ----------------------- | ----------- | ------------------------------------------------------------------ |
| `supervisor` | Superadmin              | AI agents   | Superadmin-only settings and actions                               |
| `operator`   | Full access             | AI agents   | Regular administration work (default choice)                       |
| `viewer`     | Full access (view only) | AI agents   | Checking that read-only administrators can see but not change data |
| `superadmin` | Superadmin              | People      | —                                                                  |
| `admin`      | Full access             | People      | —                                                                  |

In the production environment, logging in with the default password is refused unless `IGNORE_DEFAULT_ADMIN_PASSWORD_CHECK` is set (review environments set it).

## Documentation

- How the platform is structured and how to extend it → [Shopsys Platform Knowledge Base](https://docs.shopsys.com/en/latest/)
- Commands (build, tests, code checks) → `make help` and [Console Commands for Application Management (Phing Targets)](https://docs.shopsys.com/en/latest/introduction/console-commands-for-application-management-phing-targets/)

## Additional instructions

If the file `.agents/AGENTS.md` exists, read it before performing any task. It extends this file and its rules take precedence.
If it is missing in a git worktree, run `SCRIPT="$(git rev-parse --git-common-dir)/agent-skills.sh"; if [ -x "$SCRIPT" ]; then "$SCRIPT" sync; fi` once and look again.

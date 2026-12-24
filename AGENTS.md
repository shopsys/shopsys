# AGENTS.md

Guidance for AI agents working in the **Shopsys Platform monorepo**. This file is a signpost: it carries the architecture and always-on rules inline, and links to skills in `.agents/skills/` for the detail. The skills are plain Markdown — follow the links whether or not your agent supports a "skills" mechanism.

## Architecture Overview

Shopsys Platform is a **monorepo-based e-commerce platform**.

- **Backend**: Symfony PHP application with PostgreSQL, Redis, Elasticsearch
- **Frontend Admin**: Server-rendered Twig templates with LESS/CSS and JavaScript
- **Storefront**: Next.js/React with TypeScript, Tailwind CSS, GraphQL, pnpm
- **API**: GraphQL Frontend API for backend-storefront communication

## Monorepo Architecture

### Package-First Development

**Core Principle**: All new PHP business logic MUST be implemented in `/packages/`, NOT in `/project-base/`.

### Structure

- **`/packages/`** (PRIMARY): Core framework implementation — all PHP classes, business logic, reusable components
    - Framework Bundle (`/packages/framework/`) — main business logic
    - Frontend API (`/packages/frontend-api/`) — GraphQL API
    - Other packages — additional framework components
- **`/project-base/`** (SECONDARY): Application configuration layer
    - Configuration files (`app/config/`)
    - Rare project-specific extensions of package classes
    - Storefront React app (`storefront/`)

### Decision Guide

**Code goes in `/packages/`**: business logic, entities, facades, repositories, controllers, forms.
**Config goes in `/project-base/`**: service configuration, environment settings, routing.
Think: "Can other Shopsys projects reuse this?" → Yes = `/packages/`, No = `/project-base/`.

> **Note — `project-base/AGENTS.md` and its skills are authored for downstream projects.** `project-base/`
> ships its own `AGENTS.md`, `CLAUDE.md`, and `.agents/skills` to downstream projects (the split publishes
> the `project-base/` subfolder as the standalone `shopsys/project-base` repo). Those are the **canonical,
> project-perspective** copies of the shared skills (codebase-locator/analyzer/pattern-finder,
> research-codebase, create-plan, implement-plan, test-writing, backend-tests, storefront-tests,
> shopsys-architecture, shopsys-commands).
> They say package-first does _not_ apply and treat packages as read-only `vendor/shopsys/` — the opposite
> of the rules here. During monorepo development, follow **this** root file; the same-named skills in
> `.agents/skills/` are thin stubs that read the project-base canonical and apply one shared delta,
> `.agents/skills/monorepo-vs-project/SKILL.md`. `project-base/AGENTS.md` carries a scope guard saying the same.

## Always-on rules

- **Package-first** (above): new business logic → `/packages/`; only config and rare extensions → `/project-base/`.
- **Commands run in Docker**: PHP/Composer/Phing and storefront/pnpm run **inside containers**; git/`make`/system commands on the **host**. **Never start or stop containers yourself** — if they aren't running, ask the user. → `.agents/skills/shopsys-commands/SKILL.md`
- **After GraphQL changes, run `make generate-schema`** to sync backend and storefront (CI fails if they drift).
  When you add or change a field of a type that a storefront MCP tool returns, decide right away whether the tool's document in `packages/mcp/src/Model/Storefront/Tool/` should select it.
- **Test coverage decision**: for every implementation change, follow `.agents/skills/test-writing/SKILL.md` to name the changed behavior, inspect existing coverage and choose which tests to add, extend or reuse, or why none are needed. For storefront changes apply the scenario ownership rules in `storefront-tests`; include actual verification and remaining gaps in the handoff. Use test-first for reproducible bugs and well-defined logic when practical; this does not authorize running Cypress or preflight.
- **Coding conventions** — reuse-first (DRY/KISS), comments explain _why_, docblocks for non-obvious types, and per-folder visibility/typing:
    - `project-base/` and `utils/`: `final`, `private`, typehints & return types everywhere.
    - `packages/`: `protected` (not `private`), no typehints/return types in entities & data objects, no `final` (except FormType, which requires it) — because these are extended in project-base. The components in `packages/administration/src/Component/` are the exception — see `coding-conventions`.
      Full detail → `.agents/skills/coding-conventions/SKILL.md`.
- **Design conventions from the first line** — when planning and when implementing (not only in review): reuse an existing relation concept instead of a bespoke column or JSON, give every API field a consumer, keep names consistent across PHP/GraphQL/storefront/tests, no guards for impossible states, keep hot paths cheap. → `.agents/skills/coding-conventions/SKILL.md` (_Design conventions_)
- **Self-review before handoff** — when an implementation is done and its checks pass, review your own diff with fresh eyes (parallel read-only subagents when available) and fix what is real, before reporting it or committing. → `.agents/skills/self-review/SKILL.md`
- **Multi-domain/multi-language** is supported by default — consider it when changing entities, forms, and the API.
- **Commits** — every commit or commit message you produce (incl. amend/reword/split, and commits made on the user's behalf by other skills) follows `.agents/skills/commit-conventions/SKILL.md`: atomic functional units, Shopsys message format, never `Co-Authored-By`. Interactive grouping of the working tree → `/commit`.

## Key Configuration Files

- **Docker**: `/docker-compose.yml`, `/docker/`
- **Build**: `/project-base/app/build.xml` (Phing), `/project-base/app/rsbuild.config.ts`
- **Dependencies**: `/composer.json`, `/project-base/storefront/package.json`
- **Code Quality**: `/ecs.php`, `/phpstan.neon`, `/project-base/storefront/biome.json`
- **Database**: Doctrine ORM with PostgreSQL, migrations in `/project-base/app/src/Migrations/`

## Skills — the detail lives here

- **Commands** (build, DB, tests, checks, schema, Mutagen) → `.agents/skills/shopsys-commands/SKILL.md`
- **Coding conventions & docblocks** → `.agents/skills/coding-conventions/SKILL.md`
- **Review your own finished change** (design, simplicity, naming, tests, upgrade notes) → `.agents/skills/self-review/SKILL.md`
- **Find where code lives / how it works / example patterns** → `.agents/skills/codebase-locator`, `codebase-analyzer`, `codebase-pattern-finder`
- **Deep research · plan · implement** → `.agents/skills/research-codebase`, `create-plan`, `implement-plan`
- **Tests** — choose by product domain via `.agents/skills/test-writing/SKILL.md`: backend **including administration and Jest** → `.agents/skills/backend-tests/SKILL.md`; Next.js storefront **Vitest and Cypress routing** → `.agents/skills/storefront-tests/SKILL.md`. Cypress-specific work always uses `cypress-tests`; do not apply the Cypress toolkit to Vitest, Jest or PHPUnit.
- **Reading project-authored skills in the monorepo** (package-first + path remap) → `.agents/skills/monorepo-vs-project/SKILL.md`
- **Admin CRUD controller for an entity** (controller, handler, datagrid, form, actions, extensions) → `.agents/skills/create-crud-controller/SKILL.md`
- **Commit rules & interactive grouped commits** → `.agents/skills/commit-conventions/SKILL.md`, `.agents/skills/commit/SKILL.md`
- **Upgrade notes**: when asked to generate them, use `/generate-upgrade-notes` instead of analyzing commits by hand.
- **Cypress**: always use the project `cypress-tests` skill. Supplement it with the official `cypress-docs` skill for documentation, `cypress-explain` for read-only audits, and `cypress-author` for test changes. Verify guidance against the installed Cypress and plugin versions. Project conventions and the user's approval workflow take precedence; never start Cypress yourself. Source revision and license: `.agents/CYPRESS_AI_TOOLKIT.md`.
- **More** — the list above isn't exhaustive; browse `.agents/skills/` for the full set.

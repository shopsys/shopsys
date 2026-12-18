# AGENTS.md

Guidance for AI agents working in the **Shopsys Platform monorepo**. This file carries the architecture and the always-on rules.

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

## Always-on rules

- **Package-first** (above): new business logic → `/packages/`; only config and rare extensions → `/project-base/`.
- **Commands run in Docker**: PHP/Composer/Phing and storefront/pnpm run **inside containers**; git/`make`/system commands on the **host**. **Never start or stop containers yourself** — if they aren't running, ask the user.
- **After GraphQL changes, run `make generate-schema`** to sync backend and storefront (CI fails if they drift).
- **Coding conventions** — reuse-first (DRY/KISS), comments explain _why_, docblocks for non-obvious types, and per-folder visibility/typing:
    - `project-base/` and `utils/`: `final`, `private`, typehints & return types everywhere.
    - `packages/`: `protected` (not `private`), no typehints/return types in entities & data objects, no `final` (except FormType, which requires it) — because these are extended in project-base.
- **Multi-domain/multi-language** is supported by default — consider it when changing entities, forms, and the API.

## Key Configuration Files

- **Docker**: `/docker-compose.yml`, `/docker/`
- **Build**: `/project-base/app/build.xml` (Phing), `/project-base/app/rsbuild.config.ts`
- **Dependencies**: `/composer.json`, `/project-base/storefront/package.json`
- **Code Quality**: `/ecs.php`, `/phpstan.neon`, `/project-base/storefront/biome.json`
- **Database**: Doctrine ORM with PostgreSQL, migrations in `/project-base/app/src/Migrations/`

## Documentation

- **Contributing** (commits, pull requests, upgrade notes, backward compatibility) → `docs/contributing/`
- **Coding standards** → `docs/contributing/coding-standards.md`
- **Code quality principles** → `docs/contributing/code-quality-principles.md`
- **Commands** (build, tests, code checks) → `make help` and `docs/introduction/console-commands-for-application-management-phing-targets.md`

## Additional instructions

If the file `.agents/AGENTS.md` exists, read it before performing any task. It extends this file and its rules take precedence.
If it is missing in a git worktree, run `SCRIPT="$(git rev-parse --git-common-dir)/agent-skills.sh"; if [ -x "$SCRIPT" ]; then "$SCRIPT" sync; fi` once and look again.

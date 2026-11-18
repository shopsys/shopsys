---
name: standards-autofix
description: >
  Fixes the violations reported by a failed coding-standards check (ecs, phpstan, phplint,
  twig-lint, markdown, yaml, and the storefront's tsc, biome and knip) by editing the source from
  the check's log, then packages the fixes as fixup! commits targeting the PR commits that
  introduced each violation. Used by CI when the "Check standards" or
  "Check Storefront standards" job fails on a pull request; can also be run locally on a branch.
  It never rewrites existing history — it only appends commits for the author to review and
  autosquash.
user_invocable: true
version: 1.1.0
---

# standards-autofix (monorepo)

The canonical instructions for this skill are authored from the project perspective. **Read them first:**

- `project-base/.agents/skills/standards-autofix/SKILL.md`

Then apply the monorepo delta (package-first + path/role remap):

- `.agents/skills/monorepo-vs-project/SKILL.md`

The method — mindset, the read-the-log → fix → fixup-commits flow, author attribution, the narrow command allowlist, and the rules — follows the canonical unchanged. What differs here is the log you read, the conventions the fixes follow, and the reporting.

## Environment delta (GitHub Actions instead of GitLab CI)

You run in the `AI fix of failed standards` workflow (`.github/workflows/standards-autofix-pr.yaml`), started on demand by a `/standards-autofix` comment on the pull request or by a manual dispatch — never automatically. The job runs no containers at all: it checks the branch out, downloads the logs of the failed *Check standards* and *Check Storefront standards* jobs of the latest completed Docker build run for the PR head, and hands them to you. Editing files is the entire mechanism.

- **Target:** `$ARGUMENTS` carries the same `--merge-base`, `--standards-log` and `--storefront-standards-log` flags the canonical describes; there is no PR reference and no container name. Only the jobs that failed contribute a log, so either log flag may be missing. Empty still means a local run on the current branch.
- **Application log:** `--standards-log` is the raw GitHub Actions log of the *Check standards* job, so every line is prefixed with the job name, step name and a timestamp. The failure is `php phing standards` or `project-base/app/check-schema.sh`; the `ux:icons:lock` check lives in a different job here, so you will never see it.
- **Storefront log:** `--storefront-standards-log` is the raw log of the *Check Storefront standards* job in the same format. The fixable failures are `pnpm run check` (tsc + biome) and `pnpm run knip`; the `check-next-public-variable.sh`, `check-code-gen.sh` and tailwind-for-admin steps need the application and go under "left for a human".
- **Paths are repo-relative** exactly as the application log prints them — `packages/framework/src/...`, `project-base/app/src/...`. There is no `app/` prefix strip. The storefront log prints paths relative to `project-base/storefront/`, so prefix them with that directory.
- **Conventions:** fixes in `packages/` follow the monorepo package rules (`protected`, no `final` except FormType and the components in `packages/administration/src/Component/` — see `coding-conventions`; annotation docblocks); `project-base/` and `utils/` use `final`/`private`/full typehints — see `.agents/skills/coding-conventions/SKILL.md`.
- **Conventions beat the tool's suggestion:** a fixer or checker only knows its own rule, not ours. When its suggested fix would leave code that breaks a convention above, fix the cause instead. Typical case: ecs reports a docblock as redundant because the PR added a native parameter/return/property type to an entity or data object in `packages/` — the violation is the native type, so remove the type and keep the annotation docblock, do not delete the docblock. The same applies to a `private` or `final` that the PR added in `packages/` outside the exceptions named above.
- **Schema drift** (`check-schema.sh`, `check-code-gen.sh`) cannot be fixed here — regenerating the schema needs the application. Report it under "left for a human".

## Reporting delta

Nothing is posted to the pull request. Your summary goes to the CI job log exactly as the canonical describes, and you have no `gh` tool — the commits themselves are the deliverable a reviewer sees.

Two things to mention in it that are specific to this workflow:

- The **"Block fixup commits" check will go red** and stays red until the author squashes the fixups. That is intentional, not a failure of your work.
- The push uses a personal access token rather than `GITHUB_TOKEN`, so your commits **do** trigger a fresh CI run — that run is what actually verifies the fix.

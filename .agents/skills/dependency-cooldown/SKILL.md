---
name: dependency-cooldown
description: >
  How the dependency cooldown policy behaves (Composer `config.policy.cooldown`, pnpm
  `minimumReleaseAge`, npm `min-release-age`) and how to get a security fix installed before
  its cooldown ends without weakening the policy. Use when `composer update`,
  `composer require`, `composer install`, a pnpm or an npm command fails or skips a version
  with "still in the cooldown period", "withheld by the cooldown policy", "affected by
  security advisories", "requires composer-plugin-api" or "No matching version found ... with
  a date before", when a build of the monorepo fails on dependency resolution, when the user
  wants a fresh security release installed now, or before changing `policy` in a
  `composer.json`, `minimumReleaseAge` in `pnpm-workspace.yaml` or `min-release-age` in
  `.npmrc`.
user_invocable: true
version: 1.0.0
---

# dependency-cooldown (monorepo)

The canonical instructions for this skill are authored from the project perspective. **Read them first:**

- `project-base/.agents/skills/dependency-cooldown/SKILL.md`

Then apply the monorepo delta (path/role remap):

- `.agents/skills/monorepo-vs-project/SKILL.md`

How the policies behave, how a release is reviewed, the format of a temporary exception and
what not to do follow the canonical unchanged. What differs here is that nothing is locked,
so a collision breaks builds instead of only an update.

## Environment delta

- **There is no committed `composer.lock`** (it is ignored in `.gitignore`). The main build
  and the nightly verification resolve the dependencies on each run, so a collision of the
  cooldown with a security advisory turns them red until the cooldown of the fixed version
  passes. The canonical's step 2 (a partial update with `--no-cooldown`) changes only your
  local lock file and fixes nothing for CI. The fix here is the temporary exception (step 3).
- **Two files carry the policy of the monorepo and must stay identical**: the root
  `composer.json` and `project-base/app/composer.json`. Add and remove every exception in
  both, and verify both: `composer update --dry-run` in the root and
  `composer update --dry-run --no-scripts --working-dir=project-base/app`.
  `utils/license-acknowledgements-generator/composer.json` is a separate project with its own
  `composer.lock` and carries only the period, without the exceptions.
- **Packages do not carry the policy.** No `packages/*/composer.json` has `config.policy` or
  the `composer-plugin-api` requirement, and none should get them. Composer reads `config`
  only from the root package, so the policy of a package would apply only in the CI of its
  split repository. Most packages set `minimum-stability` to `dev` for their mutual
  dependencies, so a collision there would not fail: Composer would install the unreleased
  dev branch of the colliding package (see "With `minimum-stability` set to `dev`" in the
  canonical).
- **Expired exceptions** are removed without you: the nightly workflow
  `.github/workflows/remove-expired-cooldown-exceptions.yaml` runs
  `php .github/scripts/remove-expired-cooldown-exceptions.php composer.json project-base/app/composer.json`
  and opens a pull request from the branch `automation/remove-expired-cooldown-exceptions`, and
  the release candidate stage of `monorepo:release` stops on those still left. Both read the
  publication time of the excepted version from Packagist, not the day in the reason, and
  evaluate only the exceptions with an exact version and, for a wildcard name, only the
  packages required directly in the `composer.json`. The script needs no installed
  dependencies, run it in the `php-fpm` container when you need the exceptions gone now.
- **Local lock file**: after a change of `composer.json` your local `composer.lock` is out of
  date and `php phing composer-check` fails on it. Refresh it with `composer update --lock`
  in the `php-fpm` container.
- **Old Composer in the local image**: the `composer-plugin-api` error means the `php-fpm`
  image has to be rebuilt with `--pull`. Ask the user to do it, do not start or stop
  containers yourself.
- **Storefront**: the policy is in `project-base/storefront/pnpm-workspace.yaml`. Dependabot
  applies the same 7 days to its version update pull requests for npm and for GitHub Actions
  (`cooldown` in `.github/dependabot.yml`). Its security update pull requests are not
  delayed, so a pull request with a fresh fix may arrive within the cooldown and its lockfile
  is reviewed like any other fresh release.
- **npm**: the root npm workspaces (`packages/*/assets`, `packages/biome-config`,
  `project-base/app`) are installed from the monorepo root, so the policy that applies here is
  the root `.npmrc`; `project-base/app/.npmrc` is the copy for the projects and must hold the
  same value (npm prints `ignoring workspace config` for it here, which is expected). The
  same holds for the `engines` requirement of npm 11.10 in the root `package.json` and
  `project-base/app/package.json`. There
  is no committed `package-lock.json` (it is ignored in `.gitignore`), so
  every build resolves the npm dependencies and the canonical's step 6 fixes nothing for CI.
  A fresh version needed in CI has to be listed in `min-release-age-exclude[]` in the root
  `.npmrc`, which exempts every version of the package: it needs the user's confirmation like
  a Composer exception and is removed as soon as the version is 7 days old.
- **Documentation**: `docs/contributing/guidelines-for-dependencies.md` (sections "Cooldown
  for newly released versions" and "Collision with a security advisory") and
  `docs/storefront/dependecies.md`. When the procedure changes, change it there as well.

## Reporting delta

When you report a collision, name every red target it explains (main build, project-base)
as one cause that the exception in both files fixes. A red split package repository is not
explained by a collision, the packages do not carry the policy.

---
name: dependency-cooldown
description: >
  How the dependency cooldown policy behaves (Composer `config.policy.cooldown`, pnpm
  `minimumReleaseAge`) and how to get a security fix installed before its cooldown ends
  without weakening the policy. Use when `composer update`, `composer require`,
  `composer install` or a pnpm command fails or skips a version with "still in the cooldown
  period", "withheld by the cooldown policy", "affected by security advisories" or
  "requires composer-plugin-api", when a build of the monorepo or of a split package
  repository fails on dependency resolution, when the user wants a fresh security release
  installed now, or before changing `policy` in a `composer.json` or `minimumReleaseAge` in
  `pnpm-workspace.yaml`.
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

- **There is no committed `composer.lock`** (it is ignored in `.gitignore`). The main build,
  the nightly verification and the CI of every split package repository resolve the
  dependencies on each run, so a collision of the cooldown with a security advisory turns
  them red until the cooldown of the fixed version passes. The canonical's step 2 (a partial
  update with `--no-cooldown`) changes only your local lock file and fixes nothing for CI.
  The fix here is the temporary exception (step 3).
- **Two files carry the policy of the monorepo and must stay identical**: the root
  `composer.json` and `project-base/app/composer.json`. Add and remove every exception in
  both, and verify both: `composer update --dry-run` in the root and
  `composer update --dry-run --no-scripts --working-dir=project-base/app`.
- **Packages get no exceptions.** Every `packages/*/composer.json` carries the same policy
  for the CI of its split repository, with `shopsys/*` as the only exemption. Its
  `composer-plugin-api` requirement is in `require-dev` on purpose, in `require` it would
  force Composer 2.11 on every project that installs the package. A package whose
  dependencies collide stays red in its split repository until the cooldown passes. Do not
  add exceptions there and do not move the policy into workflow environment variables: they
  cannot carry the `shopsys/*` exemption, which would block freshly tagged packages during a
  release.
- **Expired exceptions**: `grep -n "removable after" composer.json project-base/app/composer.json`.
- **Local lock file**: after a change of `composer.json` your local `composer.lock` is out of
  date and `php phing composer-check` fails on it. Refresh it with `composer update --lock`
  in the `php-fpm` container.
- **Old Composer in the local image**: the `composer-plugin-api` error means the `php-fpm`
  image has to be rebuilt with `--pull`. Ask the user to do it, do not start or stop
  containers yourself.
- **Storefront**: the policy is in `project-base/storefront/pnpm-workspace.yaml`. Dependabot
  applies the same 7 days to its npm version update pull requests (`cooldown` in
  `.github/dependabot.yml`). Its security update pull requests are not delayed, so a pull
  request with a fresh fix may arrive within the cooldown and its lockfile is reviewed like
  any other fresh release.
- **Not covered**: npm dependencies of the root npm workspaces (`packages/*/assets`,
  `packages/biome-config`, `project-base/app`) have no cooldown.
- **Documentation**: `docs/contributing/guidelines-for-dependencies.md` (sections "Cooldown
  for newly released versions" and "Collision with a security advisory") and
  `docs/storefront/dependecies.md`. When the procedure changes, change it there as well.

## Reporting delta

When you report a collision, name every red target it explains (main build, project-base,
the affected split packages) as one cause, and say which of them the exception fixes (main
build and project-base) and which recover only when the cooldown ends (split packages).

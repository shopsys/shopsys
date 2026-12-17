---
name: dependency-cooldown
description: >
  How the dependency cooldown policy behaves (Composer `config.policy.cooldown`, pnpm
  `minimumReleaseAge`, npm `min-release-age`) and how to get a security fix installed before
  its cooldown ends without weakening the policy. Use when `composer update`,
  `composer require`, `composer install`, a pnpm or an npm command fails or skips a version
  with "still in the cooldown period", "withheld by the cooldown policy", "affected by
  security advisories", "requires composer-plugin-api" or "No matching version found ... with
  a date before", when the user wants a fresh security release installed now, or before
  changing `policy` in `composer.json`, `minimumReleaseAge` in `pnpm-workspace.yaml` or
  `min-release-age` in `.npmrc`.
user_invocable: true
version: 1.0.0
---

> **Monorepo note:** if the repository has top-level `packages/` and `project-base/` directories (the shopsys/shopsys monorepo layout, not a standalone project), also read `.agents/skills/monorepo-vs-project/SKILL.md` and the monorepo delta in `.agents/skills/dependency-cooldown/SKILL.md`.

# Dependency Cooldown

New versions of third-party dependencies are withheld for 7 days after their publication. A compromised release is usually detected and removed within hours or days, so a project that waits never installs it. The cost is that a legitimate security fix is withheld for the same 7 days. This skill covers how the policy behaves and how to let one reviewed fix through early.

The policy is described for people in the documentation: [Guidelines for Dependencies](https://docs.shopsys.com/en/latest/contributing/guidelines-for-dependencies/) and [Storefront dependencies](https://docs.shopsys.com/en/latest/storefront/dependecies/). Keep the procedure there and this skill in agreement.

**Letting a fresh release through is a security decision that belongs to a person.** Collect the evidence, prepare the change, show both to the user and commit only after they agree. The change then goes through a normal reviewed merge request.

## How Composer behaves

The policy lives in `config.policy.cooldown` of `app/composer.json` (`period`, `ignore`).

- **Composer 2.11 or newer is required.** An older Composer ignores the policy without a warning, so `composer.json` requires `composer-plugin-api` `^2.11`. The error `Root composer.json requires composer-plugin-api ^2.11, found composer-plugin-api[2.9.0]` means the Composer in use is too old: update it in the image (Docker, CI, deployment), never remove the requirement.
- **Only the root `composer.json` counts.** Composer reads `config` from the root package only. A policy in the `composer.json` of an installed package has no effect on your project, and your project needs its own.
- **`composer install` with `composer.lock` is not affected**, it installs the locked versions. Without a lock file it resolves the dependencies like `composer update` and the cooldown applies.
- **A partial update keeps the other locked versions** (`composer update vendor/package`, `composer require`). A full `composer update` re-evaluates every package: a locked version that is still in cooldown is replaced by an older one, or the update fails when no older version is installable.
- **Never withheld:** dev versions (`dev-main`), platform packages (`php`, `ext-*`), and `shopsys/*`, which is exempt in `ignore` because new platform releases must be installable right after they are tagged. Private packages of your own vendor need the same exemption (`"yourvendor/*": "reason"`), otherwise a release you tagged a minute ago cannot be installed.
- **Seeing what is withheld:** `composer update --dry-run` prints `N package version(s) withheld by the cooldown policy`, `-vv` lists every withheld version with its publication time and the time left, `composer outdated` marks newer releases that are still in cooldown.
- **`--no-cooldown`** disables the cooldown for one command and keeps the other policies. **`--no-blocking`** (also `COMPOSER_NO_BLOCKING=1`, `COMPOSER_POLICY=0`) disables every policy, including the blocking of versions with known vulnerabilities and of malware. Do not use it.
- **Exceptions cannot be set from the environment.** `COMPOSER_POLICY_COOLDOWN_PERIOD` overrides `period` and `COMPOSER_POLICY_COOLDOWN_BLOCK` overrides `block`, but `ignore` rules come only from the root `composer.json`.

## How pnpm behaves

The policy is `minimumReleaseAge` (in minutes, `10080` = 7 days) in `storefront/pnpm-workspace.yaml`, available from pnpm 10.16.

- It applies to every dependency, transitive ones included, whenever pnpm resolves versions (`pnpm add`, `pnpm update`, `pnpm install` that has to change the lockfile).
- **With pnpm 10, `pnpm install --frozen-lockfile` is not affected**, so Docker builds and CI install whatever the lockfile says. **pnpm 11 and newer check the age of the lockfile entries on every install** (unless `trustLockfile` is set), so a lockfile holding a version younger than 7 days fails there. Check `pnpm --version` before promising either behaviour.
- pnpm does not refuse versions with known vulnerabilities during an install, so the storefront has no collision like Composer has. A fresh fix is only skipped or refused until it is old enough.
- An exact version that is still in cooldown is refused. `--config.minimumReleaseAge=0` disables the policy for one command.
- `minimumReleaseAgeExclude` lists permanent exceptions. A bare package name exempts every future version of it, `name@1.2.3` only that version.

## How npm behaves

The npm dependencies of the administration have the policy in `app/.npmrc`: `min-release-age=7` (in days), available from npm 11.10. An older npm would only print `Unknown project config "min-release-age"` and install without the cooldown, so `app/package.json` requires npm 11.10 or newer in `engines` and `engine-strict=true` in `app/.npmrc` turns the mismatch into the error `EBADENGINE`: update npm in the image, never remove the requirement. `engine-strict` applies to every installed package, so the same error appears when the `engines` of a dependency do not match the Node.js or npm in use. The Cypress tests in `storefront/cypress/` are a separate npm project with its own `package-lock.json` and carry the same settings in `storefront/cypress/.npmrc` and `storefront/cypress/package.json`.

- `npm install` from `package-lock.json` and `npm ci` install the locked versions whatever their age. The cooldown applies when npm resolves versions: `npm install package`, `npm update`, and every `npm install` without a lock file.
- A requirement that only a version in cooldown satisfies fails with `ETARGET`: `No matching version found for package@1.2.3 with a date before ...`. Nothing older is silently substituted for an exact version.
- npm does not refuse versions with known vulnerabilities during an install, so there is no collision like Composer has.
- `--min-release-age=0` disables the policy for one command.
- `min-release-age-exclude[]=package` in `.npmrc` (npm 12 or newer, glob patterns allowed) is a permanent exception by package name. It cannot be limited to one version, and the dependencies of the package still follow the policy unless they match as well.

## Collision of the cooldown with a security advisory

Composer also refuses versions affected by a security advisory. Right after a security release, every older version is blocked by the advisory and the fixed version is still in cooldown, so nothing is installable:

```text
- v7.4.0, ..., v7.4.22: affected by security advisories ("PKSA-jvt1-tggb-8w72")
- v7.4.23: still in the cooldown period configured in "policy.cooldown" (available in 6 days 3 hours)
```

Tell the two situations apart before doing anything:

| The resolver output shows                                                  | Meaning                                                                                                                                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `still in the cooldown period` together with `affected by security advisories` for the same package | A collision. It ends by itself when the cooldown of the fixed version passes. To end it earlier, follow the procedure below.                                         |
| only `still in the cooldown period`                                        | Something requires a version that is too new, usually a constraint that was just raised in `composer.json`. Lower the constraint or wait, an exception is not the fix. |
| only `affected by security advisories`                                     | No fixed version exists in the allowed range. The cooldown is not involved, widen the constraint to a fixed major or minor version.                                  |

**The two lines are not always printed.** When some ancient version of the package is neither vulnerable nor fresh, Composer reports only why that version does not fit, and the collision hides behind an unrelated-looking conflict:

```text
- Root composer.json requires composer/composer ^2.2.12 -> satisfiable by composer/composer[2.2.33].
- composer/composer 2.2.33 requires psr/log ^1.0 || ^2.0 -> found psr/log[1.0.0, ..., 2.0.0] but it conflicts with your root composer.json require (^3.0).
```

A requirement that is suddenly "satisfiable by" a single old version, in a build that passed the day before without a change of `composer.json`, is the signal. Confirm it: `composer update --dry-run -vv` lists the withheld versions of the package with their publication time, and the advisories of the package explain why the versions in between are gone.

**With `minimum-stability` set to `dev` a collision does not fail at all.** When every stable version is blocked, `prefer-stable` falls back to the dev branch of the package (`7.18.x-dev`, `dev-main`), which is neither affected by the advisory nor withheld by the cooldown, so the build passes with unreleased code. A stable dependency that is suddenly locked to a dev version is the signal. Keep `minimum-stability` at the default `stable` wherever the policy is meant to hold.

Where a collision shows up:

- **A project with `composer.lock`** keeps installing (`composer install`) and deploying. It is hit only by a full `composer update` and by an update of the affected package.
- **Anything without `composer.lock`** resolves on every build, so every build fails until the collision ends.

## Installing a security fix before its cooldown ends

### 1. Review the release

The cooldown exists because a fresh release is the most likely place for a compromise, and a fake "security release" is a plausible way to deliver one. Before proposing an exception, establish and report:

- **The advisory**: its id (`PKSA-…`, `GHSA-…`, CVE), the affected version range and the version that fixes it. For Composer packages: `https://packagist.org/api/security-advisories/?packages[]=vendor/package`, or the advisory link printed by `composer audit`.
- **The publication time** of the fixed version (from `composer update --dry-run -vv`), which gives the day its cooldown ends.
- **The change itself**: the diff between the previous and the fixed version in the official repository of the package. A security patch release is normally small, touches the code the advisory describes and comes from a known maintainer. Unrelated new code, new dependencies, install scripts or obfuscated content are reasons to stop and wait for the cooldown.
- **Whether waiting is acceptable**: when the vulnerable code is not reachable in the project and the lock file keeps builds working, waiting the remaining days is the safe default. Say so instead of proposing an exception.

Choose the smallest fixed version that satisfies the constraints (the patch release of the line that is installed), not the newest release of the package.

### 2. Composer: update only that package

```bash
composer update --no-cooldown vendor/package
```

This installs the fixed version, writes it to `composer.lock` and leaves every other package on its locked version. Add `--with-dependencies` when the fix needs newer dependencies. The lock file is the whole change, `composer.json` stays untouched.

Until the cooldown of that version passes, a full `composer update` on the same project fails or downgrades the package. Use partial updates in the meantime, or add the temporary exception below when a full update cannot wait.

### 3. Composer: temporary exception

Needed when the dependencies are resolved on every build (no lock file) or a full update must work before the cooldown ends. Add the fixed version to `config.policy.cooldown.ignore`:

```json
"cooldown": {
    "period": "7 days",
    "ignore": {
        "shopsys/*": "Our own packages, projects need to install new releases right after they are tagged",
        "symfony/*": {
            "constraint": "7.4.23",
            "reason": "security release fixing PKSA-jvt1-tggb-8w72, removable after 2026-11-12"
        }
    }
}
```

- Always set `constraint` to the exact fixed version. An entry without it exempts every future version of the package, which removes the protection for that package for good.
- Put the advisory id and the day the cooldown of that version ends (publication day plus the period) into `reason`.
- One entry per colliding package. Use a wildcard name only when the same release covers several packages of one vendor at the same version, as with `symfony/*`.
- The fixed version may require a version of another package that is itself still in cooldown (`guzzlehttp/guzzle` 7.17.4 needed `guzzlehttp/psr7` 2.13.7). The resolver names it after the first exception is added. It needs its own entry, reviewed the same way, with the advisory of the fix it serves in `reason`.
- Verify with `composer update --dry-run`: it must resolve and still report withheld versions of other packages.
- Commit the exception separately, with the advisory ids and the end days in the commit message.

### 4. Remove expired exceptions

After the day named in `reason` the entry has no effect, because the version is old enough anyway. Whenever you touch the policy, look for entries past their day and remove them:

```bash
grep -n "removable after" app/composer.json
```

### 5. Storefront

```bash
pnpm update vulnerable-package --config.minimumReleaseAge=0
```

The lockfile then holds the fixed version and, with pnpm 10, frozen installs use it without further changes. With pnpm 11 or newer the lockfile entry is checked on every install, so add the exact version to `minimumReleaseAgeExclude` in `storefront/pnpm-workspace.yaml` (`- vulnerable-package@1.2.3`) and remove the entry once the version is 7 days old. When the vulnerable package is a transitive dependency that the update does not move, pin the fixed version in `pnpm.overrides` of `storefront/package.json` and run `pnpm install --config.minimumReleaseAge=0`.

### 6. Administration npm dependencies

```bash
npm install vulnerable-package@1.2.3 --min-release-age=0
```

Run it in `app/`, or in `storefront/cypress/` for a dependency of the Cypress tests. The lock file then holds the fixed version and later installs use it.

## What not to do

- Do not set `policy.cooldown.block` to `false`, shorten `period`, remove `minimumReleaseAge` or `min-release-age`, or add an exception without an exact version to get one build green.
- Do not run installs with `--no-blocking`, `COMPOSER_NO_BLOCKING=1`, `COMPOSER_POLICY=0`, `COMPOSER_POLICY_COOLDOWN_PERIOD=0` or `COMPOSER_POLICY_COOLDOWN_BLOCK=0` in CI, Dockerfiles or deployment scripts. `--no-cooldown` belongs to a single manual command for a reviewed package, never to a script.
- Do not resolve a collision from the other side by adding the advisory to `policy.advisories.ignore`. That installs the vulnerable version.
- Do not remove the `composer-plugin-api` requirement to make an old Composer work.
- Do not add an exception without the user's confirmation, see the top of this skill.

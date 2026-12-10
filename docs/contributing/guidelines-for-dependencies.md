# Guidelines for Dependencies

We care about `composer.json` unity across all repositories, and we try to avoid hidden dependencies.
So, we created a few rules we follow.

## External dependencies

We use asterisk `*` notation for PHP extensions.

We use caret `^` notation for external dependencies, and if there are more major versions possible, we use single pipe `|` notation without spaces.
For example `^6.2.0`, `^7.0`, `^5.0|^6.0|^7.0.4`.

If there is a problem, you can stabilize the dependency in a patch version, for example, `6.4.2`.
Please do it in a separate commit with an explanation in the commit message.

## Cooldown for newly released versions

New versions of external dependencies are withheld for 7 days after their release before `composer update` or `composer require` installs them.
The period is set in `config.policy.cooldown` in `composer.json` and needs Composer 2.11 or newer.
An older Composer would silently ignore the policy, so `composer.json` and `project-base/app/composer.json` require `composer-plugin-api` `^2.11` and such Composer refuses to install the dependencies.
It limits the exposure to a compromised release, as most malicious versions are detected and removed within hours or days after publication.

- `composer install` is not affected when `composer.lock` exists, it installs the versions from the lock file
- without `composer.lock` (the monorepo, split repositories of the packages), `composer install` resolves the dependencies and the cooldown applies
- `shopsys/*` packages are exempt, as they are our own releases and projects need to install them right after they are tagged
- every package has the same policy in its own `composer.json` for the CI of its split repository
- packages require `composer-plugin-api` `^2.11` in `require-dev`, so an older Composer is refused in their split repositories, but the requirement does not reach the projects that install them
- Composer reads `config` only from the root package, so the policy of a package never applies in a project that requires the package
- `composer outdated` marks the versions that are still in cooldown
- to install a version that is still in cooldown (e.g., a security fix you have reviewed), update only that package with `composer update --no-cooldown vendor/package`
- a later full `composer update` replaces such a version with the newest one outside the cooldown, or fails when no other version satisfies the constraints, so wait for the cooldown to pass or update the other packages partially

### Collision with a security advisory

Composer also refuses to install versions affected by a security advisory.
Right after a security release, the vulnerable versions are blocked by the advisory and the fixed version is still in cooldown, so the dependencies cannot be resolved:

```text
- v7.4.0, ..., v7.4.22: affected by security advisories ("PKSA-jvt1-tggb-8w72")
- v7.4.23: still in the cooldown period configured in "policy.cooldown" (available in 6 days 3 hours)
```

The monorepo has no `composer.lock`, so every build resolves the dependencies and fails until the cooldown of the fixed version passes.
To install the fix earlier, review the release and add a temporary exception for the fixed version into `config.policy.cooldown.ignore` in both `composer.json` and `project-base/app/composer.json`:

```json
"symfony/*": {
    "constraint": "7.4.23",
    "reason": "security release fixing PKSA-jvt1-tggb-8w72, removable after 2026-11-12"
}
```

- always limit the exception to the exact fixed version with `constraint`, an entry without it exempts every version of the package
- name the advisory and the day the cooldown of that version ends in the reason
- when the fixed version requires a version of another package that is still in cooldown, that version needs its own exception
- remove the exception after that day, it has no effect anymore
- packages get no exceptions, the CI of their split repositories stays red until the cooldown passes

## Working with dependencies

After you change a dependency in a package or project-base, you must obviously reflect the change in the `composer.json` of a given package.

Packages' `composer.json` files are not used automatically during development in the monorepo.
Monorepo uses root `composer.json` to contain all packages' dependencies.
Monorepo dependencies are managed manually.
If you add or change any dependency in a package or project-base, reapply the change into monorepo `composer.json`.

## How to deal with Shopsys dependencies

If the package or project-base depends on a shopsys package, we declare `dev-master` dependency.
We will change `dev-master` dependency to a released tag like `v7.0.0-alpha1` during the release.

!!! note

    During composer installation there will be installed 3-rd party software as dependencies of Shopsys Platform with licenses that are described in the document [Open Source License Acknowledgements and Third-Party Copyrights]({{github.link}}/open-source-license-acknowledgements-and-third-party-copyrights.md)

# Translation Context (noun/verb, gender, key collisions) Implementation Plan

## Overview

Message IDs are English source text. One English word can need different translations depending on where it is used:

- noun vs verb: "Order" = cs "Objednávka" / "Objednat";
- agreement with an implied noun: "Approved" = "Schválená" (review) / "Schválený" (article);
- two modules adding the same msgid: the catalogue that loads later silently overrides the other.

The plan keeps gettext `.po` and turns the existing bracket suffix (`"Search [verb]"`) into a real context mechanism:

- a call site that needs its own wording uses `"Base [context]"`;
- a locale without that entry falls back to the plain `"Base"` translation in the same locale;
- a CI lint stops two packages from translating the same msgid differently;
- then the known multi-role keys and composed sentences in backend and admin are split;
- `.po` files get usage references and a real `msgctxt` for translators;
- ICU MessageFormat becomes opt-in, per message, in PHP.

Task brief: `~/.claude/briefs/translation-context.md`.

## Current State Analysis

- `packages/framework/src/Component/Translation/Translator.php:41-70` decorates the translator. For `en` it returns the en catalogue entry or the identity of the msgid. Other locales go to Symfony, which falls back to `en`.
- Context: Symfony `PoFileLoader` parses `msgctxt` and discards it (`vendor/symfony/translation/Loader/PoFileLoader.php:58,88-92,140-145`), so same-msgid entries with different contexts collapse, last one wins. Shopsys `PoFileLoader` (`packages/framework/src/Component/Translation/PoFileLoader.php:18-53`) only filters empty msgstr.
- Bracket suffix today: 7 msgids (`Search [verb]`, `New [adjective]`, 5× `[abbreviation]`), stripped for `en` only by hand-written en msgstr (`docs/introduction/translations.md:61-62`). Without an en entry the user sees `"Search [verb]"`.
- Catalogue precedence (later wins): form-types < feeds < framework < frontend-api < administration < mcp < project-base. Extraction is per package, so nothing detects cross-package duplicates. A scan found 540 shared msgids, 32 of them translated differently (27 msgids).
- Admin JS: `project-base/app/assets/js/commands/translations/findAndSaveTranslations.js` exports `.po` entries used in JS to `translations.json`. It matches by msgid only, first file wins (project > framework > administration), all domains are flattened. `loadTranslations.js:11` adds everything with domain `null`.
- `PoDumper` (`packages/framework/src/Component/Translation/PoDumper.php:17-59`) writes only msgid/msgstr: no `#:` references, no msgctxt, no flags. Shopsys extractors store only file basenames as sources.
- `shopsys:translation:replace-source` (`packages/framework/src/Command/TranslationReplaceSourceCommand.php`, from 2017) throws a TypeError on PHP 8 on the header of any `.po` file (`:217`, `count(string)`). It has no tests and no docs.
- ICU: `messages+intl-icu` works with the Shopsys loader and ext-intl. JMS cannot keep `messages.cs.po` and `messages+intl-icu.cs.po` in one directory (`vendor/jms/translation-bundle/Util/FileUtils.php:47-61` collapses them). bazinga 8.0.0 formats ICU without a locale (`translator.js:136`).

## Desired End State

- `t('Approved [article status]')` renders the cs/sk entry when it exists, otherwise the cs/sk translation of `"Approved"`. In `en` it renders `"Approved"` without an en entry. The same holds in admin JS.
- `php phing standards` at the monorepo root fails when two packages translate the same domain + locale + msgid differently, when a translation has a placeholder the msgid does not have or unbalanced `{{ }}`, and (from phase 4) when an ICU message is invalid.
- No divergent duplicate and no placeholder bug remains. The confirmed sk/cs mistranslations are fixed.
- Backend and admin call sites that used one key in several roles or for owners of different gender have their own context keys. Composed sentences are whole messages. Counts use plural forms.
- `.po` files show `#:` references (file, no line) and write context keys as `msgctxt` + `msgid`.
- A msgstr written in ICU syntax (`{count, plural, …}`) is formatted as ICU in PHP, per entry, with no file renaming.
- `docs/introduction/translations.md` documents the convention and the split process for a new language.

### Key Discoveries:

- `MessageCatalogue::defines()` checks only the locale's own messages, so the fallback can test the context key in the current locale and switch to the base id before Symfony's en fallback runs.
- Empty msgstr entries are not "defined" (`PoFileLoader.php:34-38`), so empty context entries from a dump trigger the fallback.
- No runtime consumer outside `Translator.php` and the admin JS export reads catalogues directly. The suffix rule is needed in exactly those two places.
- Of the 32 divergent duplicates only `Expired` has call sites that mean different things (mcp token vs admin price list and gift voucher). The other 30 are typos or machine translations of the same meaning.
- JMS loads existing `.po` files through `translation.loader.po`, so routing ICU entries inside the loader is invisible to JMS.
- JMS Messages carry sources (`Message::mergeScanned`), so the dumper can write references once extractors store full paths.

## What We're NOT Doing

- Storefront (Next.js) translations. Brief: "Ne, jen backend a admin".
- Switching to another format (Fluent, XLIFF, semantic keys). Brief: "Ne. Nechme tedy PO."
- Running the lint in downstream projects. Brief: "Jen monorepo".
- Prefilling new context entries in `.po` with the base translation as `#, fuzzy`. Brief: "1. Vynech".
- Teaching `replace-source` msgctxt. The command is deleted. Brief: "ok, smažme ho".
- Changing translated values that migrations already wrote to the DB (26 migrations call `t()`). These are admin-editable data and a new locale copies them from a template locale.
- Pre-emptive splits of keys whose translation is the same for every owner today (Active, Display, Pending, Approved/Rejected for reviews and review photos, Cancelled, Future, New, Visible, Hidden, Scheduled, Draft/Published, permission names) or keys only used by migrations (Done, Canceled, In Progress, Withdrawn). A key is split when a language needs it, by the documented process.
- Untranslated strings that are not a context problem (e.g. `'Copy'` in `AdministratorRoleGroupController.php:54`).
- Lint rules without a consumer in this plan: case twins, identical duplicates, new-bare-short-key, context-falls-back, malformed context, ICU file/msgid/placeholder guards.
- Separate `+intl-icu` files and JMS `--intl-icu`.
- ICU in admin JS (bazinga formats ICU without a locale). Admin JS plurals keep `transChoice`.
- ICU MessageFormat in PHP: plural forms separated by `|` cover every current need; `select` is out of scope.
- ICU `select` and Translator safety nets for it; bulk ICU conversion of validator messages whose limits are ≥ 5 (correct today).

## Implementation Approach

Four phases, one PR each, each phase usable on its own. Phase 1 creates the mechanism and the guard and cleans data. Phase 2 uses the mechanism at the call sites. Phase 3 changes only `.po` representation and tooling; runtime output stays the same. Phase 4 adds ICU per entry.

Line numbers in this plan were taken from the current working tree. Admin `messages.*.po` on `mg/vindima` have about 141 extra lines from uncommitted WIP, so implement on a clean branch and re-check numbers.

### Design decisions

- **One context syntax, `"Base [context]"`, regex `^(.*\S) \[[a-z][a-z0-9 -]*\]$`.** Reuses the existing bracket convention. All 7 existing bracket ids match it, no other id ends in ` [lowercase]`, uppercase markers like `"Size [M]"` are not touched. Extractors need no change, because a context key is just another literal.
- **The context names the usage or owner, never grammar**: `[article status]`, `[token]`, `[log action]`, `[verb]` only where the role is the usage. A grammatical label like `[feminine]` cannot anticipate distinctions of languages nobody has tried yet; a usage label can be split later.
- **Same-locale fallback to the base** (brief decision 2). Splitting a key is never breaking: cs/sk/en output stays identical until someone translates the new entry. The cost is that a needed form can stay hidden, so a PR that splits a key because of a known cs/sk difference adds the cs/sk entries in the same PR.
- **Divergent duplicates**: split only `Expired`; in the other 30 cases align the broken copy with the correct one (brief decision 4, refined). Deleting a copy does not work, because each package uses the msgid and the next dump re-adds it.
- **Lint is one command in framework, wired only into the monorepo root `standards`** (brief: "Jen monorepo"). The root `build.xml` passes the translation directories as arguments, the same way `translations-dump` lists package directories, so the command needs no bundle discovery. No CI workflow change: `.github/workflows/docker-build.yaml` job `standards` already runs root `php phing standards`. Errors only, no warning level, no baseline: phase 1 fixes all 33 current errors.
- **Admin JS export reads only the `messages` domain.** The base lookup pulls short words that collide across domains (`dataFixtures` "Search" = "Vyhledávání" vs admin "Hledat"). No JS call passes a domain, so this is safe.
- **ICU lives only in msgstr, routed per entry at load time** into `<domain>+intl-icu`. The msgid stays plain English with legacy placeholders, so the identity/en path keeps working. Separate `+intl-icu` files are impossible with JMS.
- **Shared regex**: one public constant `Translator::CONTEXT_PATTERN`, reused by `PoDumper` in phase 3. The JS copy is covered by a test with the same cases as PHP.
- **Hot path**: `Translator::trans()` runs on every translation. `getIdWithoutContext()` returns early when the id does not end with `]`, so the regex runs only for bracket ids.

---

## Phase 1: Context fallback, lint, data cleanup

### Overview

Make `"Base [context]"` safe to use in PHP and admin JS, add the CI guard, and fix every error it reports today plus the confirmed sk mistranslations.

### Changes Required:

#### 1. Translator fallback

**File**: `packages/framework/src/Component/Translation/Translator.php`
**Changes**: after resolving the catalogue (`:47`), switch to the base id when the locale does not define the context id. Add a protected helper.

```php
$catalogue = $this->originalTranslatorBag->getCatalogue($resolvedLocale);
$baseId = $this->getIdWithoutContext($normalizedId);

if ($baseId !== $normalizedId && !$catalogue->defines($normalizedId, $resolvedDomain)) {
    $normalizedId = $baseId;
}
```

```php
public const string CONTEXT_PATTERN = '~^(.*\S) \[([a-z][a-z0-9 -]*)\]$~su';

protected function getIdWithoutContext(string $id): string
{
    if (!str_ends_with($id, ']')) {
        return $id;
    }

    return preg_replace(static::CONTEXT_PATTERN, '$1', $id);
}
```

**Tests**: `packages/framework/tests/Unit/Component/Translation/TranslatorTest.php` (existing style: mocked inner translator, stubbed bag with a real `MessageCatalogue`, names `testTransWith<Situation>Returns<Result>`). Cases:

- cs, context key missing → inner translator called with the base id;
- cs, context key defined → called with the context id;
- en, context key missing → base id via identity, parameters applied;
- en, explicit `'Link [abbreviation]' => 'L'` → `'L'`;
- data provider for the regex: `Search [verb]` → `Search`; `Size [M] [unit]` → `Size [M]`; unchanged: `Size [M]`, `Expecting [date] soon`, `Search[verb]`, `[verb]`.

#### 2. Admin JS export fallback

**Files**:

- new `project-base/app/assets/js/commands/translations/contextFallback.js` (+ `contextFallback.test.js`)
- `project-base/app/assets/js/commands/translations/findAndSaveTranslations.js`

**Changes**:

- `contextFallback.js` exports `getIdWithoutContext(id)` (same regex) and `addContextFallbacks(allTranslations, usedIds)`. For each used context id that a locale does not have, it adds the locale's base msgstr; for `en` without a base entry it adds the base id. A key translated nowhere gets only the en entry, and bazinga falls back to en, the same as PHP.
- `findAndSaveTranslations.js`:
    - load base ids too: `const wantedIds = new Set(translations.flatMap(id => [id, getIdWithoutContext(id)]))` and filter by `wantedIds.has(item.msgid)`;
    - read only `messages.*.po`;
    - write `addContextFallbacks(allTranslations, translations)`.

**Tests**: `contextFallback.test.js`, `test.each` style of the sibling tests: regex cases, cs falls back to base, explicit sk context entry kept, en strips suffix, explicit en `[abbreviation]` kept, untranslated key gets only en.

#### 3. Lint command

**Files**:

- new `packages/framework/src/Command/TranslationLintCommand.php`
- root `build.xml`
- new `packages/framework/tests/Unit/Command/TranslationLintCommandTest.php` + fixtures in `packages/framework/tests/Unit/Command/Resources/TranslationLint/`

**Changes**:

- `shopsys:translation:lint <directories>...` (`#[AsCommand]`, protected readonly constructor injection of the Shopsys `PoFileLoader`, pattern of `ListContextsCommand.php:19-31`; output pattern of `packages/administration/src/Command/AccessControlCommand.php:56-92`).
- Load each `<domain>.<locale>.po` of the given directories with the Shopsys `PoFileLoader`, so empty msgstr is ignored as at runtime.
- Rules (all errors, exit `Command::FAILURE` when any):
    - `divergent-duplicate`: same domain + locale + msgid, different non-empty msgstr in two directories;
    - `placeholder-mismatch`: msgstr contains a `%x%` / `{{ x }}` token the msgid does not have (exact token), or `{{` and `}}` counts differ.
- Root `build.xml`: new hidden target `translations-lint` (alphabetically between `translations-dump` and `twig-lint`, enforced by `phing-config-check`) that runs `bin/console shopsys:translation:lint` with every package `translations` / `src/Resources/translations` directory and `project-base/app/translations` (the directories `translations-dump` already writes to); add it to `depends` of `standards` and `standards-diff` (`:180,182`).

**Tests** (pattern `packages/framework/tests/Unit/Command/CheckRedisCommandTest.php:31-50`: build the command, `run(new StringInput('<dirs>'), new BufferedOutput())`, assert code and output): clean set → 0; two directories with different `Expired` → 1 and both values listed; `{{ name }` → 1; `{{limit}}` vs `{{ limit }}` → 1; empty msgstr in one directory → 0.

#### 4. Split `Expired`

**Files**:

- `packages/mcp/templates/content/superadmin/listGrid.html.twig:7` → `'Expired [token]'|trans`
- `packages/administration/templates/content/priceList/grid/validityStatus.html.twig:4` → `'Expired [price list]'|trans`
- `packages/administration/templates/content/giftVoucher/statusBadge.html.twig:13` → `'Expired [gift voucher]'|trans`
- `.po`: replace `msgid "Expired"` in `packages/mcp/translations/messages.{cs,sk}.po` and `packages/administration/translations/messages.{cs,sk}.po` by the new keys

| Key                      | cs      | sk      |
| ------------------------ | ------- | ------- |
| `Expired [token]`        | Vypršel | Vypršal |
| `Expired [price list]`   | Vypršel | Vypršal |
| `Expired [gift voucher]` | Vypršel | Vypršal |

These keep what admins see today (the mcp form wins now). en needs no entry.

#### 5. Align the other divergent duplicates

**Changes**: make the losing copy match the winning text, except rows marked VISIBLE, where both copies are fixed. fw = `packages/framework/src/Resources/translations`, adm = `packages/administration/translations`, pb = `project-base/app/translations`, fe = `packages/frontend-api/src/Resources/translations`.

| msgid                                                             | file                             | new msgstr                                                                      |
| ----------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------- |
| Email templates (cs)                                              | fw messages.cs.po                | E-mailové šablony                                                               |
| Parameter value of type color (cs) VISIBLE                        | adm messages.cs.po               | Hodnota parametru typu barva                                                    |
| Please check the correctness of all data filled. (cs)             | fw messages.cs.po                | Prosím zkontrolujte správnost všech vyplněných údajů.                           |
| Please check the correctness of all data filled. (sk) VISIBLE     | adm messages.sk.po               | Prosím, skontrolujte správnosť všetkých vyplnených údajov.                      |
| Requested at (cs / sk)                                            | fw messages.{cs,sk}.po           | Vyžádáno dne / Vyžiadané dňa                                                    |
| Save changes (sk)                                                 | fw messages.sk.po                | Uložiť zmeny                                                                    |
| Billing address (sk) VISIBLE                                      | fw + adm messages.sk.po          | Fakturačná adresa                                                               |
| Do you really want to delete this file? … (sk)                    | fw messages.sk.po                | admin text (…odpojený…)                                                         |
| Extended SEO categories (sk)                                      | fw messages.sk.po                | Rozšírené SEO kategórie                                                         |
| Inquiries (sk)                                                    | fw messages.sk.po                | Dopyty                                                                          |
| Measurement units (sk)                                            | fw messages.sk.po                | Merné jednotky                                                                  |
| New blog article (sk)                                             | fw messages.sk.po                | Nový blogový článok                                                             |
| Personal information overview (sk) VISIBLE                        | fw + adm messages.sk.po          | Prehľad osobných údajov                                                         |
| Price including VAT (sk)                                          | fw messages.sk.po                | Cena vrátane DPH                                                                |
| Products overview (sk)                                            | fw messages.sk.po                | Prehľad produktov                                                               |
| Promo codes (sk)                                                  | fw messages.sk.po                | Promo kódy                                                                      |
| Refunded amount (sk)                                              | fw messages.sk.po                | Refundovaná čiastka                                                             |
| Super Administrator (sk) VISIBLE                                  | adm messages.sk.po               | Super administrátor                                                             |
| Tax number (sk)                                                   | fw messages.sk.po                | DIČ                                                                             |
| Total price (sk)                                                  | fw messages.sk.po                | Celková cena                                                                    |
| Upon inquiry (sk) VISIBLE                                         | fw + adm messages.sk.po          | Na dopyt                                                                        |
| Watchdogs (sk) VISIBLE                                            | adm messages.sk.po               | Watchdogy (and `Watchdogs overview` → Prehľad watchdogov)                       |
| Uploaded image is too large (…) (cs/sk) VISIBLE                   | pb validators.{cs,sk,en}.po      | delete the files: the entry is their only one and project-base has no use of it |
| New password must be at least {{ limit }} characters long (cs/sk) | pb customerValidators.{cs,sk}.po | frontend-api text                                                               |
| Please enter new password (cs)                                    | pb customerValidators.cs.po      | Zadejte prosím nové heslo                                                       |
| Please enter your email address (cs)                              | pb customerValidators.cs.po      | Prosím zadejte svůj e-mail                                                      |
| Email cannot be longer than {{ limit }} characters (sk) VISIBLE   | pb customerValidators.sk.po      | E-mail nemôže byť dlhší ako {{ limit }} znakov                                  |

#### 6. Mistranslations and the placeholder bug

**cs placeholder bug (500 error today)**: `packages/framework/src/Resources/translations/messages.cs.po:949` `Customer user role group <strong>{{ name }}</strong> deleted.` → `Skupina práv <strong>{{ name }}</strong> byla smazána.` The flash is rendered by `Twig::createTemplate()`, so the missing `}` throws after the delete.

**sk (single-meaning keys, `.po` only)**:

| msgid                                                                                                           | file               | now                                 | new                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------- | ------------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Schedule                                                                                                        | fw, adm            | Rozvrh                              | Naplánovať                                                                                                                       |
| Display                                                                                                         | fw                 | Zobrazenie                          | Zobraziť                                                                                                                         |
| Order saving failed                                                                                             | fw                 | Ukladanie objednávky zlyhalo        | Poradie sa nepodarilo uložiť                                                                                                     |
| There was an error while saving. The order isn't saved.                                                         | fw                 | Pri uklade dšla chyba. …            | Pri ukladaní nastala chyba. Poradie nebolo uložené.                                                                              |
| Ordering                                                                                                        | fw, adm            | Objednávanie                        | Radenie                                                                                                                          |
| Duplicate                                                                                                       | fw                 | Duplikát                            | Duplikovať                                                                                                                       |
| Fix                                                                                                             | fw                 | Opraviť                             | Oprava                                                                                                                           |
| Started at                                                                                                      | fw                 | Začať o                             | Začiatok                                                                                                                         |
| Filter parameters                                                                                               | fw                 | Filtrovať parametre                 | Parametre filtra                                                                                                                 |
| Offer in feed                                                                                                   | product-feed-zbozi | Ponuka vo feede                     | Ponúkať vo feede                                                                                                                 |
| Future                                                                                                          | adm                | Budúcnosť                           | Budúci                                                                                                                           |
| Amount                                                                                                          | adm                | Suma                                | Množstvo                                                                                                                         |
| Display personal information settings                                                                           | adm                | Zobraziť nastavenia osobných údajov | Nastavenia zobrazenia osobných údajov                                                                                            |
| Approved                                                                                                        | fw, adm            | Schváleno                           | Schválená                                                                                                                        |
| Rejected                                                                                                        | fw, adm, pb        | Zamietnuto                          | Zamietnutá                                                                                                                       |
| Resolved                                                                                                        | fw                 | Vyriezená                           | Vybavená                                                                                                                         |
| Open                                                                                                            | pb dataFixtures    | Otvoriť                             | Otvorená                                                                                                                         |
| Email cannot be longer than {{ limit }} characters                                                              | fw validators      | …dlþhší…                            | E-mail nemôže byť dlhší ako {{ limit }} znakov                                                                                   |
| Billing address `<strong>…{{ name }}…</strong>` modified                                                        | fw                 | Fúktúračná adresa … upravená        | Fakturačná adresa … bola upravená                                                                                                |
| Billing and delivery address / Billing data                                                                     | fw                 | Fúktúračná …                        | Fakturačná a doručovacia adresa / Fakturačné údaje                                                                               |
| SEO combination of category with ID … not found / Selected transfer issue was not found                         | fw                 | …was sa nenašli                     | proper sk sentences                                                                                                              |
| Sales including/excluding VAT settings / Save warehouse settings / Show in the category / Total order price (…) | fw                 | half English                        | Nastavenia predaja s DPH/bez DPH / Uložiť nastavenia skladu / Zobraziť v rozcestníku / Celková cena objednávky (bez DPH)/(s DPH) |

Existing DB rows written by migrations (`Rejected`, `Resolved`) stay as they are; only new installs get the fixed text.

#### 7. Docs

- `docs/introduction/translations.md:61-62`: replace the `[noun]/[verb]` paragraph with the convention: context names usage/owner; status/state labels always carry the owner; same-locale fallback; a PR that splits a key adds cs/sk entries where they differ; never compose sentences from translated fragments, never inject a translated word into another message, counts always use plural forms; the process when a new language needs a distinction (translator reports the msgid and usages, developer adds a context only at the differing call sites).
- Upgrade note (invisible manual action for projects): copy the change of `findAndSaveTranslations.js` and add `contextFallback.js` in the project's `assets/js/commands/translations/`.

### Success Criteria:

#### Automated Verification:

- [ ] Framework unit tests pass: `docker compose exec php-fpm php vendor/bin/phpunit -c packages/framework/phpunit.xml packages/framework/tests/Unit/Component/Translation packages/framework/tests/Unit/Command`
- [ ] project-base Jest passes: `docker compose exec php-fpm npm --prefix project-base/app run tests:unit`
- [ ] Lint reports no error: `docker compose exec php-fpm php phing translations-lint`
- [ ] Standards pass: `docker compose exec php-fpm php phing standards`
- [ ] Dump is stable: `docker compose exec php-fpm php phing translations-dump` leaves no diff

#### Manual Verification:

- [ ] cs admin: deleting a customer user role group shows the flash, no 500
- [ ] Price list, gift voucher and MCP token grids show "Vypršel" (cs) / "Vypršal" (sk)
- [ ] A temporary `t('Approved [article status]')` shows "Schváleno" in cs and "Approved" in en; a temporary `Translator.trans('Search [verb]')` in admin JS shows "Vyhledat" / "Search"
- [ ] sk admin shows "Uložiť zmeny", "Naplánovať", "Zobraziť" in the product mass action, "Schválená" for an approved review

---

## Phase 2: Split multi-role keys and composed sentences (backend + admin)

### Overview

Give the call sites whose wording differs by owner their own context, replace sentence fragments with whole messages, and use plural forms for counts. Every new key gets cs and sk entries in the same commit; en needs none. Keys whose translation is the same for every owner today stay bare (see "What We're NOT Doing").

### Changes Required:

#### 1. Multi-role keys

| Call site                                                                                                                                                                                                                                  | New msgid             | cs        | sk        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- | --------- | --------- |
| `packages/administration/src/Controller/OrderListController.php:156`, `packages/administration/templates/content/order/detail/sections/basic_information_view.html.twig:95`                                                                | `Created [order]`     | Vytvořena | Vytvorená |
| `packages/framework/src/Model/Complaint/ComplaintGridFactory.php:39`                                                                                                                                                                       | `Created [complaint]` | Vytvořena | Vytvorená |
| `packages/framework/src/Model/Inquiry/InquiryGridFactory.php:36`, `packages/administration/templates/content/inquiry/detail.html.twig:39`                                                                                                  | `Created [inquiry]`   | Vytvořena | Vytvorený |
| `packages/administration/src/Controller/BlogArticleAuthorController.php:56`, `packages/framework/src/Form/Admin/Blog/BlogArticleAuthorFormType.php:52`, `packages/framework/src/Controller/Admin/BlogArticleAuthorPickerController.php:46` | `Name [person]`       | Jméno     | Meno      |

`Created` today is sk "Vytvorené" for all three (wrong for each); `Name` is cs "Název" for a person.

#### 2. Entity log action badge

**Files**: `packages/administration/src/Component/EntityLog/Timeline/TwigComponent/EntityLogTimelineComponent.php`, `packages/administration/templates/content/entityLog/timeline.html.twig:43,80`
**Changes**: `{{ action|capitalize|trans }}` builds the msgid at runtime (never extracted, imperative for past events, "Update" untranslated everywhere). Add a method next to `getActionBadgeClass()` (`:188`), same `match` pattern:

```php
public function getActionLabel(string $action): string
{
    return match ($action) {
        EntityLogActionEnum::CREATE => t('Created [log action]'),
        EntityLogActionEnum::UPDATE => t('Updated [log action]'),
        EntityLogActionEnum::DELETE => t('Deleted [log action]'),
        default => $action,
    };
}
```

Twig: `{{ this.getActionLabel(firstLog.action) }}` / `{{ this.getActionLabel(entityLog.action) }}`. cs Vytvořeno / Upraveno / Smazáno, sk Vytvorené / Upravené / Odstránené.
**Test**: extend `packages/administration/tests/Unit/Component/EntityLog/Timeline/TwigComponent/EntityLogTimelineComponentTest.php` with `SetTranslatorTrait` (stub returns the msgid).

#### 3. Mass action confirm

**Files**: `packages/framework/src/Form/Admin/Product/ProductMassActionFormType.php:40-45`, `packages/framework/assets/js/admin/components/MassActionConfirm.js:13,26`
**Changes**: today the lowercased option text is injected into `Do you really want to %action% %count% product?` (sk renders "Naozaj chcete zobrazenie 30 produkt"). Add `choice_attr` with `data-confirm-action` = `hide`/`display`; in JS pick a literal key per action with `Translator.transChoice(…, count)`:

- `Do you really want to hide %count% product?|Do you really want to hide %count% products?`
- `Do you really want to display %count% product?|Do you really want to display %count% products?`

cs `Opravdu chcete skrýt %count% produkt?|… produkty?|… produktů?`, sk `Naozaj chcete skryť %count% produkt?|… produkty?|… produktov?` (and "zobrazit"/"zobraziť").
**Test**: Jest next to `packages/framework/assets/js/admin/components/SinglePicker.test.js`; mock `transChoice` and assert the key for each action.

#### 4. Plurals with the existing pipe syntax

- `packages/administration/templates/content/entityLog/timeline.html.twig:63`: `'%count% entry|%count% entries'|trans({'%count%': group|length})`; cs `%count% záznam|%count% záznamy|%count% záznamů`, sk `…záznam|…záznamy|…záznamov`.
- `packages/administration/assets/src/js/utils/recommendedLength.js:35-38`: `Translator.transChoice('Used: %count% character. Recommended max. %recommendedLength%|Used: %count% characters. Recommended max. %recommendedLength%', currentLength, { recommendedLength })` with cs/sk three forms.

#### 5. Grid pager

**Files**: `packages/administration/templates/datagrid/grid.html.twig:250-265`, `packages/administration/templates/content/stock/listGrid.html.twig:17`, `packages/mcp/templates/content/changeRequest/list.html.twig:108`, `.po` entries of the pager nouns
**Changes**: the pager reads "Zobrazuji [limit] {{ entityName }}: 1 - 30 from 120". The entity names are lowercase plural msgids used only by the `{% set entityName = '…'|trans %}` setters, translated in the nominative ("státy"). Limits are always ≥ 10 (`packages/framework/src/Component/Grid/Grid.php:43`, smallest custom limit `BlogArticleAuthorController.php:33`), so cs/sk always need the genitive plural.

- `.po` only: change the cs/sk msgstr of every pager noun to the genitive plural (no code change in the 27 setters):

| Setter (under `packages/administration/templates/content/` unless noted) | cs                      | sk                                    |
| ------------------------------------------------------------------------ | ----------------------- | ------------------------------------- |
| default `records` in `grid.html.twig`                                    | záznamů                 | záznamov                              |
| uploadedFile/listGrid                                                    | souborů                 | súborov                               |
| order/listGrid                                                           | objednávek              | objednávok                            |
| categorySeo/listGrid                                                     | SEO kombinací kategorií | pripravených SEO kombinácií kategórií |
| flag/listGrid                                                            | příznaků                | príznakov                             |
| unit/listGrid                                                            | jednotek                | jednotiek                             |
| inquiry/listGrid                                                         | poptávek                | dopytov                               |
| parameterValue/listGrid                                                  | hodnot parametru        | hodnôt parametrov                     |
| brand/listGrid                                                           | značek                  | značiek                               |
| blog/article/listGrid                                                    | článků blogu            | článkov blogu                         |
| product/listGrid                                                         | produktů                | produktov                             |
| complaint/listGrid                                                       | reklamací               | reklamácií                            |
| giftPlan/listGrid                                                        | dárkových plánů         | darčekových plánov                    |
| watchdog/listGrid, watchdog/detail/listGrid                              | hlídacích psů           | watchdogov                            |
| vat/listGrid                                                             | sazeb DPH               | sadzieb DPH                           |
| promoCode/listGrid                                                       | slevových kupónů        | promo kódov                           |
| complaintStatus/listGrid                                                 | stavů reklamací         | stavov reklamácií                     |
| administrator/listGrid                                                   | administrátorů          | administrátorov                       |
| orderStatus/listGrid                                                     | stavů objednávek        | stavov objednávok                     |
| parameter/listGrid                                                       | parametrů               | parametrov                            |
| article/listGrid                                                         | článků                  | článkov                               |
| newsletter/listGrid                                                      | odběratelů newsletteru  | odberateľov                           |
| seo/page/listGrid                                                        | SEO stránek             | SEO stránok                           |
| country/listGrid                                                         | států                   | štátov                                |
| currency/listGrid                                                        | měn                     | mien                                  |
| customer/listGrid                                                        | zákazníků               | zákazníkov                            |
| `packages/mcp/templates/content/superadmin/listGrid.html.twig`           | tokenů                  | tokenov                               |

- `stock/listGrid.html.twig:17` sets `'Warehouse'` (shared with other uses): change to `'warehouses'|trans`, cs "skladů", sk "skladov".
- Range as a whole message in `grid.html.twig:265` and `changeRequest/list.html.twig:108`: `'%from% - %to% of %total%'|trans({...})`, cs/sk `%from% - %to% z %total%`; the bare `from` loses these consumers.

Before changing a msgstr, check with grep that the lowercase msgid has no other consumer than the setter.

#### 6. Composed strings

| File:line                                                                                                                               | New code                                                                                     | cs                                             | sk                                             |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| `packages/framework/src/Model/Mail/MailTemplateConfiguration.php:206`                                                                   | `t('Order - %statusName%', ['%statusName%' => $orderStatus->getName()])`                     | Objednávka - %statusName%                      | Objednávka - %statusName%                      |
| same `:220`                                                                                                                             | `t('Complaint - %statusName%', […])`                                                         | Reklamace - %statusName%                       | Reklamácia - %statusName%                      |
| `packages/framework/src/Model/GoPay/GoPayOrderMapper.php:42`                                                                            | `t('Order number %number%', ['%number%' => $order->getNumber()])`                            | Objednávka č. %number%                         | Objednávka č. %number%                         |
| same `:89`                                                                                                                              | `t('Gift voucher %code%', ['%code%' => $giftVoucher->getCode()])`                            | Dárkový poukaz %code%                          | Darčekový poukaz %code%                        |
| `packages/framework/src/Model/Article/ArticleFacade.php:150-153`, `packages/framework/src/Controller/Admin/ArticleController.php:96-99` | `t('Articles in footer %number%', ['%number%' => 1])` (×4)                                   | Články v patičce %number%                      | Články v päte %number%                         |
| `packages/administration/templates/content/default/index.html.twig:62`                                                                  | `'Turnover in %currency%'\|trans({'%currency%': currencySymbolDefault()})`                   | Obrat v %currency%                             | Obrat v %currency%                             |
| `packages/framework/assets/js/admin/components/PromoCodeGroup.js:21`                                                                    | `Translator.trans('Bulk coupons with prefix %prefix%', { prefix: '<b>' + prefix + '</b>' })` | Hromadné kupóny s prefixem %prefix%            | Hromadné kupóny s prefixom %prefix%            |
| `packages/administration/src/Twig/Runtime/DateTimeAgoRuntime.php:44-50`                                                                 | `t('today at %time%', …)` / `t('yesterday at %time%', …)`                                    | dnes v %time% / včera v %time%                 | dnes o %time% / včera o %time%                 |
| `packages/framework/src/Component/EntityLog/ChangeSet/Formatter/CollectionChangesFormatter.php:27,40` (`.po` only)                      | msgid unchanged                                                                              | Přidáno %dataType%: … / Odebráno %dataType%: … | Pridané %dataType%: … / Odobraté %dataType%: … |

GoPay: check the length limit of `order_description` and item `name` (same length as today).
**Test**: new `packages/administration/tests/Unit/Twig/Runtime/DateTimeAgoRuntimeTest.php` (stubbed formatter, locale facade and clock, `SetTranslatorTrait`).

#### 7. Docs

`docs/introduction/translations.md`: examples of the no-fragments rule taken from this phase (pager, mass action, log badge).

### Success Criteria:

#### Automated Verification:

- [ ] Administration unit tests pass: `docker compose exec php-fpm php vendor/bin/phpunit -c packages/administration/phpunit.xml`
- [ ] Framework admin Jest passes: `docker compose exec php-fpm npm --prefix packages/framework/assets run tests:unit`
- [ ] Administration Jest passes: `docker compose exec php-fpm npm --prefix packages/administration/assets run tests:unit`
- [ ] Lint, standards and a stable dump as in phase 1

#### Manual Verification:

- [ ] Entity log badge shows "Vytvořeno / Upraveno / Smazáno" (cs), "Updated" no longer English in cs/sk
- [ ] Product mass action confirm for 1, 3 and 30 products reads correctly in cs and sk
- [ ] Grid pager reads "objednávek: 1 - 30 z 120" style correctly in cs and sk
- [ ] Order, complaint and inquiry grids show "Vytvorená" / "Vytvorený" in sk; blog author form shows "Jméno" in cs

---

## Phase 3: Translator UX in `.po`

### Overview

Translators see where each message is used and get context keys as real gettext `msgctxt`. Runtime output does not change.

### Changes Required:

#### 1. Context helper

No new class. `PoDumper` splits ids with `Translator::CONTEXT_PATTERN` from phase 1; the loader composes `"Base [ctx]"` by plain concatenation.

#### 2. Loader: `msgctxt` → `"Base [ctx]"`

**File**: `packages/framework/src/Component/Translation/PoFileLoader.php`
**Changes**: override protected `loadResource()` (copy of Symfony's `:62-123`, because `saveItem`/`addMessage` are private): keep `msgctxt` including continuation lines, keep Symfony's skipping of `#, fuzzy` entries, build the key as `$msgid . ' [' . $msgctxt . ']'` when a context is present. `load()` and `loadIncludingEmpty()` stay. Old-format files (context inside msgid) keep loading unchanged.

#### 3. Dumper: references and msgctxt

**Files**: `packages/framework/src/Component/Translation/PoDumper.php`, `packages/framework/src/Resources/config/services.yaml:534`
**Changes**:

- inject `%kernel.project_dir%`;
- per message write `#: <path>` lines (unique, sorted, relative to the package root, no line numbers: `Path::makeRelative()` then strip `../` and `packages/<pkg>/`);
- write `msgctxt "ctx"` + `msgid "Base"` for context keys (split with `Translator::CONTEXT_PATTERN`).

#### 4. Extractors store full paths

**Files**: `PhpFileExtractor.php:75`, `ConstraintMessageExtractor.php:124`, `ConstraintMessagePropertyExtractor.php:126,156`, `ConstraintViolationExtractor.php:133` (all `packages/framework/src/Component/Translation/`), `packages/administration/src/Component/Translation/CrudEntityNameExtractor.php:114`
**Changes**: `getFilename()` → `getPathname()` in `new FileSource(…)`.

#### 5. Admin JS export reads msgctxt

**Files**: `project-base/app/assets/js/commands/translations/contextFallback.js` (+ its test), `findAndSaveTranslations.js:25-32`
**Changes**: add `createTranslationId(item)` to `contextFallback.js`: `item.msgctxt ? \`${item.msgid} [${item.msgctxt}]\` : item.msgid`; `findAndSaveTranslations.js` maps ids with it.

#### 6. Delete `replace-source`

**Files**: delete `packages/framework/src/Command/TranslationReplaceSourceCommand.php`, `TranslationSourceReplacement` and `TranslationReplaceSourceCommandException` (used only by the command).
Upgrade note: command `shopsys:translation:replace-source` was removed.

#### 7. Regenerate and document

- Run `php phing translations-dump`: one-time diff of about 15 000 `#:` lines across ~68 `.po` files, plus msgctxt conversion of the bracket ids. Commit it as a separate generated commit.
- `docs/introduction/translations.md`: how msgctxt and `#:` references appear in `.po` files.

### Success Criteria:

#### Automated Verification:

- [ ] Framework unit tests pass, incl. `PoDumperTest` (references, msgctxt, `Size [M]` untouched), new `PoFileLoaderTest` (msgctxt key, multi-line msgctxt, empty skipped, dump → load round trip) and updated extractor tests
- [ ] project-base Jest passes (`contextFallback.test.js` incl. `createTranslationId`)
- [ ] `msgfmt -c` accepts every `.po` file: `find packages project-base/app/translations -name '*.po' -exec msgfmt -c -o /dev/null {} \;`
- [ ] Second `translations-dump` leaves no diff; lint and standards pass

#### Manual Verification:

- [ ] A `.po` file opened in Poedit shows context and references for `Search [verb]`
- [ ] Admin pages render identical texts before and after the dump in cs, sk, en

---

## Phase 4: Opt-in ICU (dropped)

Dropped on 2026-12-12: its only use, the cs/sk plural of `Country code cannot be longer than {{ limit }} characters`, works with plural forms separated by `|` in msgstr, because the validator passes `%count%`. That translation is fixed in phase 1 instead.

---

## Testing Strategy

### Unit Tests:

- Translator fallback and ICU formatting (`packages/framework/tests/Unit/Component/Translation/`)
- Lint command rules (`packages/framework/tests/Unit/Command/TranslationLintCommandTest.php`)
- Loader and dumper round trip, references
- Admin JS: context fallback, msgctxt id, mass action key choice
- Entity log label, DateTimeAgoRuntime

### Manual Testing Steps:

1. Log in as `supervisor` in cs, open price lists, gift vouchers and the product list; check statuses, pager and mass action confirm.
2. Switch admin to sk and repeat; check the sk fixes from phase 1.
3. Open an entity detail with history; check the log badges.
4. Delete a customer user role group in cs; the flash appears without an error.

## Performance Considerations

`Translator::trans()` gets one `str_ends_with()` per call, plus one regex and one `defines()` only for ids ending in `]`. ICU detection in phase 4 runs at load time, so it is cached with the catalogue.

## Migration Notes

- Phase 1: behaviour change for projects: a context key missing in a locale now shows the same-locale base translation instead of English. Projects copy the `findAndSaveTranslations.js` change.
- Phase 3: `replace-source` removed; `.po` files of projects are regenerated with references and msgctxt on their next dump. Old-format files still load.
- Context keys never break existing project overrides of the base key: the fallback goes through the merged catalogue.

## References

- Task brief: `~/.claude/briefs/translation-context.md`
- Prototypes (outside the repo): fallback and lint `/Volumes/work/shopsys/framework/.claude/worktrees/wf_33aa8c45-f7d-14/.scratch-pragma/`, loader/dumper/ICU `/private/tmp/claude-501/-Volumes-work-shopsys-framework/f8d23c98-4fef-4efb-a3e9-c2442b47ba14/scratchpad/p34/`, JS fallback `/private/tmp/claude-501/-Volumes-work-shopsys-framework/f8d23c98-4fef-4efb-a3e9-c2442b47ba14/scratchpad/p1rt/`
- Research notes per phase: `/private/tmp/claude-501/-Volumes-work-shopsys-framework/f8d23c98-4fef-4efb-a3e9-c2442b47ba14/scratchpad/plan/research-*.md`

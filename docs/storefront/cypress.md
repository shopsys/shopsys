# Cypress

For E2E testing, we use [Cypress](https://www.cypress.io/). Below you can read answers to some of the questions you might have.

## How to structure your cypress folder?

### e2e folder

This folder is where you should put your test suites and domain-specific helpers. These would be things related to a single part of the application you are testing, such as helper which only focus on authentication, cart, or order.

You should split your tests into domain-specific subfolders. This helps to balance the tests and make it clear what each test suite focuses on. Some examples are the aforementioned authentication, cart, or order. Other examples could be adding to cart.

- e2e/
    - domainSpecificFunctionality/
        - domainSpecificFunctionality.cy.ts
        - domainSpecificFunctionalitySomeOtherPart.cy.ts
        - domainSpecificFunctionalitySupport.ts

### fixtures folder

Here you can put any static values and demodata you would need. This could be strings to fill-in in inputs, things you would expect to find in a page, etc.

The fixtures folder contains several important files for managing test data:

- `demodata.ts` - Contains static test data and URL generation logic
- `translationKeys.ts` - Contains all English source strings used as translation keys
- `generators.ts` - Functions for generating dynamic test data

### Working with Translations

When writing Cypress tests that work across multiple locales, it's crucial to handle translations properly. The codebase provides a robust system for dynamic translation loading based on the `TEST_LOCALE` environment variable.

#### Translation Keys vs Pre-loaded Translations

There are two main ways to access translations in your tests:

1. **`translationKeys`** (from `translationKeys.ts`) - English source strings that serve as keys for `.po` files
2. **`translations`** (from `support/index.ts`) - Pre-loaded translations based on `TEST_LOCALE`, available globally in tests

**When to use each:**

- Use `translationKeys` with the `t()` function for **dynamic translation at test runtime**
- Use `translations` for **pre-loaded translations** that are loaded once at test initialization

#### The `t()` Function for Dynamic Translation

The `t()` function is the recommended way to get translations in your tests. It dynamically looks up translation keys in `.po` files based on the current `TEST_LOCALE`.

```typescript
import { translationKeys } from 'fixtures/demodata';
import { t } from 'support';

// Use t() with translation keys for dynamic translation
t(translationKeys.order.confirmation.czechPost).then((translatedText) => {
    cy.getByTID([TIDs.order_confirmation_page_text_wrapper]).should('contain.text', translatedText);
});
```

**How it works:**

1. Takes an English source string (e.g., `'Czech post'`)
2. Looks it up in `dataFixtures.{locale}.po` based on `TEST_LOCALE`
3. Returns the translated text (e.g., `'Česká pošta'` for Czech, `'Slovenská pošta'` for Slovak)
4. Falls back to the original key if translation not found

#### Handling HTML Tags in Translation Keys

Some translation keys in `.po` files include HTML tags (e.g., `<b>`, `<i>`). When checking text content, you may need to handle both cases:

```typescript
// Function that handles both with and without HTML tags
export const checkOrderConfirmationStatusText = (transportSpecificTextKey: string) => {
    const keyWithBold = `<b>${transportSpecificTextKey}</b>`;

    t(keyWithBold).then((translatedWithBold) => {
        if (translatedWithBold !== keyWithBold) {
            // Translation found with bold tags - strip them for text comparison
            const textWithoutTags = translatedWithBold.replace(/<\/?b>/g, '');
            cy.getByTID([TIDs.pages_orderconfirmation]).should('contain.text', textWithoutTags);
        } else {
            // Try without bold tags
            t(transportSpecificTextKey).then((translated) => {
                cy.getByTID([TIDs.pages_orderconfirmation]).should('contain.text', translated);
            });
        }
    });
};
```

#### Best Practices for Translation Testing

1. **Prefer Language-Independent Checks**: When possible, check for language-independent data (product codes, numbers, UUIDs) instead of translated text:

```typescript
// GOOD: Check for language-independent product identifier
cy.getByTID([TIDs.order_detail_items]).should('contain.text', staticData.products.helloKitty.name); // Brand/model stays the same

// AVOID: Checking full translated product names
cy.getByTID([TIDs.order_detail_items]).should('contain.text', 'Television 22" Sencor...'); // "Television" is translated
```

3. **Use `translationKeys` with `t()` for Dynamic Translation**: When you need to verify translated content dynamically:

```typescript
// GOOD: Dynamic translation
checkOrderConfirmationStatusText(translationKeys.order.confirmation.czechPost);

// BAD: Hardcoded English text
cy.contains('the Czech Post will try to deliver...');
```

3. **Use Localized URL Helpers**: Always get URLs from the `url` object to support multi-locale routing:

```typescript
// GOOD: Locale-aware URL
cy.url().should('contain', url.order.orderDetail);

// BAD: Hardcoded URL
cy.url().should('contain', '/order-detail/');
```

4. **Single Domain Setup**: For single domain testing, you need to configure multiple files consistently. The `TEST_LOCALE` environment variable must match across all configuration files.

**Files requiring `TEST_LOCALE` configuration:**

- **`gitlab.ci.yml`** - Set `TEST_LOCALE` value for CI pipeline
- **`docker-build.yaml`** - Set `TEST_LOCALE` value for Docker builds
- **`docker-compose.github-actions.cypress.yml`** - Set `TEST_LOCALE` value for GitHub Actions
- **`Makefile`** - Set `TEST_LOCALE` value (default is `en`)

```bash
# Default is en, change to your desired locale if needed
-docker compose run --rm -e TEST_LOCALE=en cypress
+docker compose run --rm -e TEST_LOCALE=cs cypress
```

**Domain and locale configuration files:**

- **`domains.yaml`** - Configure single domain with matching locale:

```yaml
domains:
    - id: 1
      load_demo_data: true
      locale: en # Must match TEST_LOCALE and defaultLocale
      name: shopsys
      timezone: Europe/Prague
      type: b2c
```

- **`next.config.js`** - Set correct `defaultLocale` in domains configuration:

```javascript
domains: [
    {
        publicGraphqlEndpoint: process.env.PUBLIC_GRAPHQL_ENDPOINT_HOSTNAME_1,
        url: process.env.DOMAIN_HOSTNAME_1,
        defaultLocale: 'en', // Must match TEST_LOCALE and domains.yaml locale
        currencyCode: 'EUR',
        // ... rest of config
    },
];
```

- **`parameters_common.yaml`** - Set `locale` (cs) and correct language order in `shopsys.allowed_admin_locales` (['cs', 'en', 'sk'])

- **`config/routes.ts`** - Keep only the single domain in the `DomainId` type and in every route:

```typescript
type DomainId = 1;

export const routes = {
    '/': {
        1: '/',
    },
    '/cart': {
        1: '/cart',
    },
    // ... the path of the single domain only
} as const satisfies Record<`/${string}`, { readonly [Id in DomainId]?: `/${string}` }>;
```

**Important**: All locale values must be synchronized across these files for tests to work correctly. Mismatched locales will cause translation and routing issues in Cypress tests.

#### Translation File Structure

The translation system works with three layers:

1. **`translationKeys.ts`** - English source strings organized by domain
2. **`dataFixtures.{locale}.po`** - Backend translations (mounted from `/app/translations/`)
3. **`common.json`** - Storefront translations (from `/public/locales/{locale}/`)

The `t()` function searches in this order:

1. First checks `common.json` for the key
2. Falls back to `.po` files if not found
3. Returns the original key if no translation exists

This multi-layer approach ensures comprehensive translation coverage across the entire application.

#### Docker Volume Configuration for Translations

For Cypress tests to access translation files, ensure your `docker-compose.yml` includes these volume mounts for the cypress service:

```yaml
volumes:
    - ./project-base/storefront/public/locales:/app/public/locales:delegated
    - ./project-base/app/translations:/app/app-translations:delegated
```

These mounts provide:

- `public/locales` - Storefront translations (`common.json`)
- `app-translations` - Backend translations (`dataFixtures.{locale}.po`)

### support folder

Here you can put various global helpers, such as custom cypress commands, or similar. Because cypress only allows one support file, if you use multiple, you will have to import them as a whole into `/cypress/index.ts`.

You can put all commands or support functions related to API (such as manual mutations or queries) in `/support/api.ts`.

#### GraphQL requests and `checkGQL`

For GraphQL requests, prefer the `checkGQL` child command defined in `project-base/storefront/cypress/support/api.ts`. It makes requests fail fast with a helpful error message instead of timing out when `body.data.*` is missing.

- Always set `failOnStatusCode: false` on `cy.request` so the error payload can be read even on HTTP 4xx/5xx.
- Call `.checkGQL('<OperationName>')` right after the request. The operation name must be explicit.
- On success, `checkGQL` yields `body.data` so you can chain `.its('...')` or `.then(...)` directly.
- On error, the command throws with a rich message: `[GQL] <Operation> failed: <message> (status <code>[, code <extCode>[, userCode <userCode>]])`.
    - If GraphQL returns `extensions.validation`, it is flattened under a `Validation:` section with the `input.` prefix removed from field names.
- Logging: `checkGQL` writes a `cy.log` entry before throwing so the GUI log always shows what failed.

Usage examples

- Success path (example: add to cart):

```ts
cy.request({
    method: 'POST',
    url: 'graphql/',
    headers: {
        'Content-Type': 'application/json',
        /* optionally: 'X-Auth-Token': `Bearer ${accessToken}` */
    },
    body: JSON.stringify({
        operationName: 'AddToCartMutation',
        query: `mutation AddToCartMutation($input: AddToCartInput!) { AddToCart(input: $input) { cart { uuid } } }`,
        variables: { input: { cartUuid, productUuid, quantity: 1 } },
    }),
    failOnStatusCode: false,
})
    .checkGQL('AddToCartMutation')
    .its('AddToCart.cart.uuid')
    .then((uuid) => {
        /* assertions */
    });
```

- Negative/validation scenario (two options):
    - Prefer asserting on the thrown message using `Cypress.once('fail', ...)` (keeps the command consistent and still fail-fast):

```ts
Cypress.once('fail', (err) => {
  expect(String(err.message)).to.contain('RegistrationMutation failed');
  expect(String(err.message)).to.match(/Validation:/);
  expect(String(err.message)).not.to.contain('input.');
  return false; // prevent the test from failing after verifying the error
});

cy.request({ /* ... invalid input ... */, failOnStatusCode: false })
  .checkGQL('RegistrationMutation');
```

- Or, if you need to inspect `errors` without throwing, skip `checkGQL` and assert on `response.body.errors` manually:

```ts
cy.request({ /* ... */, failOnStatusCode: false }).then((res) => {
  const body = typeof res.body === 'string' ? JSON.parse(res.body) : res.body;
  expect(body.errors).to.be.an('array').and.not.empty;
  // further assertions
});
```

Migration from `.its('body.data.*')`

- Before:
    - `cy.request(...).its('body.data.Product')`
- After:
    - `cy.request({ ..., failOnStatusCode: false }).checkGQL('ProductQuery').its('Product')`

Headers and auth

- Many helpers in `support/api.ts` take care of auth cookies/headers for you. If writing raw requests:
    - Set `Content-Type: application/json`.
    - When needed, add `'X-Auth-Token': 'Bearer ' + accessToken` (read from `cy.getCookie('accessToken')`).

JSON envelope

- Prefer sending the GraphQL envelope as a JSON string via `body: JSON.stringify({ operationName, query, variables })` for consistency and to avoid payload-type mismatches.

Type definitions

- `cypress/cypress.d.ts` declares the `checkGQL` command as returning the `body.data` shape:
    - `checkGQL<T = any>(operationName: string): Cypress.Chainable<T>`
    - After `checkGQL`, you can safely chain `.its('...')` on `data`.

### TIDs.ts

Here you should put all data test IDs (TIDs) used in the app. Having them in a single TS file which can be globally referenced is helpful for maintenance and keeping track of used or unused IDs.

### cypress.d.ts

Here you should put type definitions for your custom cypress commands which are defined using `Cypress.Commands.add`. This is necessary as otherwise cypress cannot infer the types.

### snapshots folder

This is where all snapshots created using `takeSnapshotAndCompare` are stored. They are stored under the provided name (the title of the test plus the name provided as a function parameter).

### videos folder (uncommited)

This is where all videos from your tests are stored.

### screenshots folder (uncommited)

This is where all screenshots from your tests are stored. They are not the same as the snapshots, as these are generated even when running your tests in `base` mode. However, they can be used to compare your snapshots with the given test run. They are also the images based on which the snapshot diffs are generated (diffs between `snapshots` and `screenshots`).

### snapshotDiffs folder (uncommited)

This is where snapshot diffs are stored if a test fails because of visual regression. You have to keep in mind that even though only a single snapshot failing in a given test means that all diffs for that suite are saved. This results in potentially multiple _empty_ snapshot diffs. You should always check the cypress test logs to find out exactly which snapshot has failed.

## How to write tests?

### General guidelines

Your tests should ideally test a small and isolated part of the application. For example, it is better to split the order process into multiple steps (adding to cart, adding a promo code, choosing transport, choosing payment, filling in personal information) and test each of them separately, rather then as a whole. This is because to test all combinations (adding products from multiple places, choosing different transports, etc.) by testing the entire order, we would have to have a very large amount of tests, where many things would be repeated unnecessarily. However, if we split them and test all variants of a partial step, we test all combinations implicitly. Nevertheless, it is still helpful to write complex tests, especially as regression tests for some recurrent bugs.

To be more specific, you should group all tests for a specific part of the application in a single test suite using the `describe` method as seen below. Name it the same way your file is named.

Each test should be named in a way to describe what the test and the application should do. Below are some examples:

- Should add a product to cart and check the cart
- Should not be allowed to see transport options if cart is empty
- Should login from header and then log out

In the `beforeEach` hook, you can run various preparation logic. There are also other hooks, which you can find in the cypress documentation. One of the specific things you might want to do is to reset the zustand storage as visible below. Another thing could be to visit a specific page, such as the cart page if all your tests only focus on that page.

```ts
describe('<Domain Specific Functionality> tests', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
    });

    it('should do something', () => {
        ...
    });
});
```

### Using arrow functions for `it()` blocks

Use arrow functions for `it()` blocks. Snapshot names are generated with `getSnapshotIndexingFunction()` and do not require access to `this.test?.title`.

Keep `function` callbacks where Mocha's context is required, such as a `before()` hook calling `this.skip()`. Arrow functions cannot access that context.

### Custom cypress commands

Below are some examples of custom commands. We mention only those, that should be used instead of the default cypress commands.

- `cy.waitForStableAndInteractiveDOM()`: Waits for hydration, dispatches a `resize` event in the application window, and checks that no deferred-render commits are pending and no skeletons, NProgress bar or loader elements remain in the DOM. It then uses the shared `waitForDomStability()` helper to observe a 500 ms interval without DOM mutations, with a 20-second deadline, and repeats the readiness checks. The observer disconnects on success, timeout or navigation; the removed `cy.waitForStableDOM()` command is no longer used.
- `cy.visitAndWaitForStableAndInteractiveDOM` (instead of `cy.visit`): Use this command for visiting pages. This command makes sure that the tests wait for the DOM to be stable, ensuring that the tests do not click on non-interactive (yet visible) elements. It also ensures there are no skeletons and that the NProgress loading bar is not in the DOM.
- `cy.reloadAndWaitForStableAndInteractiveDOM` (instead of `cy.reload`): Use this command for reloading pages. This command makes sure that the tests wait for the DOM to be stable, ensuring that the tests do not click on non-interactive (yet visible) elements. It also ensures there are no skeletons and that the NProgress loading bar is not in the DOM.

These helpers do not guarantee that every API request or lazy import has finished. Keep scenario-specific assertions for the content and controls required by the next interaction.

#### How to write a custom cypress command

If you want to add a custom cypress command using `Cypress.Commands.add`, which might be helpful if you want to define a command "the cypress way" and allow it to be chained with other commands, you need to add a similar entry in the `/support/index.ts` file. You will need to set its name and interface, together with the actual logic. In the end, you might need to return a suitable cypress object to allow for chaining.

```ts
Cypress.Commands.add('youCustomCommandName', (param1: string, param2: number) => {
    // the command logic

    // optionally return the cypress object if you want to chain it, for example by returning cy.get, or similar
    return cy.get(...);
});
```

Another thing is that you should modify `cypress.d.ts`, where you should put type definitions for your custom cypress commands which are defined using `Cypress.Commands.add`. This is necessary as otherwise cypress cannot infer the types.

### Visual regression tests

Another important part of our cypress tests is visual regression. This allows us to take a screenshot of the application at any point and compare it with a base screenshot every time the tests are run. This way you make sure that the app looks the same, and that your changes did not break it visually.

For this purpose, the `takeSnapshotAndCompare` helper method can be used. Initialize `getSnapshotIndexingFunction()` with the snapshot group and a subgroup index unique within that group. Pass an explicit, stable index for each capture and a descriptive label; together they form the snapshot filename under `/snapshots`. Keep existing indices when removing other captures.

```ts
import { getSnapshotIndexingFunction, SNAPSHOT_GROUP, takeSnapshotAndCompare } from 'support';

const SUBGROUP_INDEX = 0;
const getSnapshotFullIndexAsString = getSnapshotIndexingFunction(SNAPSHOT_GROUP.CART, SUBGROUP_INDEX);

it('should do something', () => {
    ...
    // do something
    ...
    takeSnapshotAndCompare(getSnapshotFullIndexAsString(0), 'screenshot name suffix');
    ...
    // do something else
    ...
    takeSnapshotAndCompare(getSnapshotFullIndexAsString(1), 'another screenshot name suffix');
});
```

To verify that an action does not change the UI, reuse the same snapshot ID and label for both captures:

```ts
it('should do something', () => {
    const snapshotId = getSnapshotFullIndexAsString(2);
    takeSnapshotAndCompare(snapshotId, 'screenshot name suffix');
    ...
    // do something that should not change the UI
    ...
    takeSnapshotAndCompare(snapshotId, 'screenshot name suffix');
});
```

The `takeSnapshotAndCompare` helper method does several things.

1. Scroll to the bottom of the page and back up (this is done in order to load all images that are lazy-loaded before the actual screenshot, so it is not done for element screenshots)
2. Black-out (cover) all elements which should not be part of the screenshot
3. Remove pointer events from elements which have hover or active states that could break the screenshots
4. Take the screenshot
5. Compare the screenshot to the base snapshot
6. Return all blacked-out elements back (uncover them)
7. Reset pointer events of the previously blocked elements (point 3.)

The implementation lives in `project-base/storefront/cypress/support/index.ts`. Keep readiness and cleanup there rather than copying the helper into individual specs.

The helper waits for hydration, pending `useDeferredRender()` commits and loading indicators, retains page scrolling, and then prepares temporary screenshot styles. After the final layout changes it waits for fonts, relevant unmasked images and a quiet DOM before measuring blackout rectangles. Styles and masks are restored after capture and also from `afterEach` when a test fails.

The `data-deferred-render-pending` body attribute counts pending deferred hook commits. It does **not** mean every network request, lazy import or third-party widget has completed. Keep explicit assertions for the content/state being captured; a quiet DOM alone cannot detect future asynchronous work.

#### Sizes of screenshots (`capture` parameter)

Choose a full-page screenshot for page composition, a viewport screenshot for visible overlays/context, or an element TID for an isolated visual state. Full-page captures cover more layout but also include more unrelated sources of change. Important values still need explicit assertions.

#### Give the application more time to prepare before the screenshot (`wait` parameter)

The existing `wait` parameter controls the retained scroll sequence: wait, scroll down, wait, scroll up, wait, each using one fifth of the duration. Element captures retain a single wait. This is not proof of readiness and increasing it is not a flakiness fix; the helper also checks observable readiness. Do not remove this sequence until deferred and lazy content has been verified in the actual browser.

#### Hiding/covering parts of the application for the screenshot (`blackout` parameter)

It is also possible to hide/cover parts of the UI with a blackout box (simple `div` element over the element with a specified TID). This is helpful if your UI contains element which change randomly or change with time (using timers). You can also specify the blacked-out element's `z-index` using the `zIndex` parameter, as you might need to render it above or below various other DOM elements.

Masks use the target rectangle and scroll coordinates of the application document, without a hard-coded scrollbar offset. Place image TIDs on fixed-size wrappers so image loading cannot change the masked area. Missing optional targets are skipped; assert required content separately. Only masks created for the current capture are removed during cleanup.

#### Removing pointer-events (`ELEMENTS_WITH_DISABLED_HOVER_DURING_SCREENSHOTS` config)

It can happen that your screenshots contain some elements in active or hovered state. This is a cypress issue, which is sometimes hard to track. If you do not face any problems with this, you can ignore it, including the config for fixing this (`ELEMENTS_WITH_DISABLED_HOVER_DURING_SCREENSHOTS`). However, if it happens that your tests fail from time to time, because sometimes some elements are hovered, and sometimes not, you can stabilize your tests by extending this config with such elements. By doing that, those elements will not have any pointer events for the duration of taking a screenshot (`pointer-events: none !important`). The config accepts both a CSS selector (`#my-id`, `.my-class`) or a TID.

```ts
const ELEMENTS_WITH_DISABLED_HOVER_DURING_SCREENSHOTS = ['#newsletter-form-privacyPolicy', TIDs.simple_header_contact];
```

There is one important consideration. If you specify an element which has to be hovered or clicked during a screenshot, it will not work.

#### Screenshots error threshold

You can also set the comparison threshold. For example, the `0.02` threshold seen below means that 2% of the image pixels can change without the tests failing. This can be modified in any way necessary, but remember to keep a balance. The higher the threshold, the less false positives you will get, but the more differences and bugs can stay unnoticed. For example, if you have a page with order detail, where only the total price is wrong, if the page is large enough, the mistake in the price might be less than, for example, 2%. On the other hand, if you do not allow any differences (`errorThreshold: 0`), you might get some false positives, because of unnoticable differences.

```ts
compareSnapshotCommand({
    capture: 'fullPage',
    errorThreshold: 0.02,
});
```

## How to run tests?

You can run your tests both using the CLI (usually run as `cypress run`) and using the cypress interactive GUI (usually run using `cypress open`). To make sure that the test runs are consistent, use the provided make commands located in `Makefile` in the project root. These commands run the tests using a separate dedicated storefront copy (`storefront-cypress`). Furthermore, the back-end application is set to a test environment with a dedicated database. Last, but not least, running it via docker makes sure that your OS does not influence the tests, which can happen, e.g. by font smoothing, which causes differences in visual regression tests.

### TEST_LOCALE Environment Variable

All Cypress test commands use the `TEST_LOCALE` environment variable to determine which locale translations to load. The default value is `en` (English).

To run tests with a different locale, you need to:

1. Update the `TEST_LOCALE` value in the Makefile (or pass it directly to the docker command)
2. Ensure all related configuration files match the locale (see [Single Domain Setup](#best-practices-for-translation-testing) section)

Example of overriding the locale:

```bash
# Run tests with Czech locale instead of default English
docker compose run --rm -e TYPE=regression -e COMMAND=run -e TEST_LOCALE=cs cypress
```

### How to run tests using the CLI (`cypress run`)?

Use `make help-tests` for a summary. The primary commands are:

- `make run-acceptance-tests-regression`: run all acceptance scenarios and compare screenshots against committed references.
- `make run-specific-test-regression SPEC=e2e/cart/cartLogin.cy.ts`: run all scenarios in one spec file, with screenshot comparison.
- `make open-acceptance-tests-regression`: open the GUI for debugging (display setup is described below).
- `make run-smoke-tests`: check basic page health. This is not a replacement for complete user-flow tests.

Visual failures produce difference images in `storefront/cypress/snapshotDiffs/`. A regression run does not replace reference PNGs.

All these commands build the Cypress image before changing the local environment, prepare test data and recreate the test storefront. They attempt to restore the development environment after setup or test failure, and on handled interruption. Failed headless runs return a nonzero status even if cleanup succeeds; a cleanup failure also fails the command. A forced kill or Docker failure can still require manual recovery with `make cypress-cleanup`.

#### Advanced commands and compatibility

`selected-acceptance-tests-regression` still offers interactive spec selection. The existing `run-acceptance-tests-base`, `run-specific-test-base SPEC=…`, `selected-acceptance-tests-base` and `open-acceptance-tests-base` commands remain available, but are separated from the primary help.

**Base means reference generation, not a different test suite. These commands replace reference PNGs.** For the Shopsys monorepo, generate references on GitHub with the `regenerate screenshots` PR label. Projects using the GitLab template have the manual `regenerate-storefront-screenshots` job. Review generated references before accepting them.

### Running functional checks without visual snapshots

For development with frequent UI changes, add `SKIP_SNAPSHOTS=1` to any regression Makefile command:

```bash
make run-acceptance-tests-regression SKIP_SNAPSHOTS=1
make run-specific-test-regression SPEC=e2e/cart/cartLogin.cy.ts SKIP_SNAPSHOTS=1
make selected-acceptance-tests-regression SKIP_SNAPSHOTS=1
make open-acceptance-tests-regression SKIP_SNAPSHOTS=1
```

Both the project and monorepo Makefiles pass this value into the Cypress container. The default is `0`: omit the parameter or use `SKIP_SNAPSHOTS=0` to restore visual checks.

This mode skips `takeSnapshotAndCompare()`, including its screenshot-only preparation and callback. The surrounding scenario and functional assertions still run; functional failures still fail the headless command after environment cleanup. Automatic screenshots on failure remain enabled. No reference PNGs are generated or replaced, and combining this mode with a `base` regeneration command is rejected.

A passing functional-only run does not verify appearance. Application builds, data preparation and functional test steps still run, so this does not skip the entire test environment setup.

### Snapshot mode in CI

- **Monorepo GitHub Actions:** both regression and regeneration explicitly use `SKIP_SNAPSHOTS=0`. The optional local setting does not disable visual CI checks.
- **Project GitLab:** the pipeline variable `SKIP_SNAPSHOTS` defaults to `"0"`. Set it to `"1"` for functional-only regression runs during development. The manual regeneration service pins `0`, even when the pipeline variable is `1`.
- **Other CI integrations:** explicitly pass `-e TYPE=regression -e COMMAND=run -e TEST_LOCALE=en -e SKIP_SNAPSHOTS=0` to `docker compose run --rm … cypress` for normal verification, or `SKIP_SNAPSHOTS=1` for functional-only runs. A host environment variable alone is not forwarded into a container unless the Compose configuration or CLI passes it.

The shared container entrypoint rejects unknown modes and refuses reference generation with snapshots disabled before installing dependencies or running tests. GitHub's label trigger and GitLab's manual regeneration remain separate provider-specific workflows.

### How to run tests using the cypress interactive GUI (`cypress open`) on Mac?

Unfortunately, you cannot just simply run cypress tests in docker and use the cypress GUI. Especially on Mac, you will have to allow the docker application to connect to a display port and stream the visual data to your screen. Allowing this is fairly straightforward and should take you just a couple of minutes. All steps you need to do are described in [this tutorial](https://sourabhbajaj.com/blog/2017/02/07/gui-applications-docker-mac/). You should only focus on the parts titled **Install XQuartz** and **Run XQuartz**. These are the only steps you will have to do. You do not have to care about getting your host machine IP, as we have prepared a general command which should cover all scenarios. After installing and setting up XQuartz, you can continue by reading the next block, which describes how to run the tests with GUI.

### How to run tests using the cypress interactive GUI (`cypress open`) on Linux or Mac + XQuartz?

If you use Linux or Mac, where you have previously installed and set-up XQuartz as described above, you have these two commands available to run cypress tests with the interactive GUI.

- `open-acceptance-tests-base`: This command opens the cypress interactive GUI, where you can select and run tests. Similar to `run-acceptance-tests-base`, this command allows screenshot regeneration. This means that whatever your tests generate at that point will be considered the new base case. By running this, the tests will not fail because of visual differences, but might still fail because of the cypress tests failing themselves. Make sure to only run this once you are sure that your application behaves as expected. If you set the base to an invalid state, once it is fixed, your tests will start failing.
- `open-acceptance-tests-regression`: This command opens the cypress interactive GUI, where you can select and run tests. Similarly to `run-acceptance-tests-regression`, this command runs the tests without allowing screenshot regeneration. This should be used most of the time if you want to check your application. If this command fails because of visual differences, there will be screenshot diffs generated in a `/snapshotDiffs` folder. You can analyze them to see the differences which caused an issue.

### Extra make commands

There are some extra make commands you can use:

- `prepare-data-for-acceptance-tests` runs just the necessary commands to prepare the BE and API for cypress tests. This includes switching BE to test mode, running database migrations, and related. It can also be helpful while debugging, as described in the [paragraph about debugging tests containing registration](#debugging-tests-containing-registration).

### Gotchas when running tests

#### Debugging tests containing registration

Our tests include scenarios where we register with a static email (which is the most comfortable way of running visual regression tests). However, this means that if you use `open-acceptance-tests-base` or `open-acceptance-tests-regression`, and run a specific test with registration multiple times, the test will fail, as you will try to register with a previously registered email. For this, there are several workarounds:

- if you need to do quick, iterative debugging, where you run the same test multiple times, you can take that specific test and change from a static email to a generated one like shown in the diff below. This will fail your visual regression tests (if run with the `open-acceptance-tests-regression` command), but will allow you to debug. Once you understand and fix the bug, you can switch back to the static email.

```diff
- generateCustomerRegistrationData('some-static-email@shopsys.com')
+ generateCustomerRegistrationData()
```

- if you only need to run the test with registration one more time, it might be easier for you to use the `prepare-data-for-acceptance-tests` make command. It only runs the most necessary data preparation logic, such as cleaning the database and uploading fresh demo data.

#### Screenshots containing mouse cursor when running cypress interactive GUI

Because we run the cypress interactive GUI through docker, if you leave your mouse cursor on the GUI while a screenshot for visual regression tests is being taken, it will fail the test, as the cursor will be included in the screenshot. This is a _funny_ gotcha, that might raise some eyebrows, but the easiest way to avoid this issue is to just move your cursor outside of the GUI.

As described above in the [section about running tests](#how-to-run-tests), to update your screenshots, you can run the `run-acceptance-tests-base` make command. This way, all your screenshots which have changed will be regenerated and the new values will be stored in `/snapshots`.

#### Killing the cypress interactive GUI and finishing the make commands

Though this may be obvious, when running `open-acceptance-tests-base` or `open-acceptance-tests-regression`, the make commands will not finish until you close the GUI window and kill the GUI runner. Only then will your cypress script end, storefront cypress will be killed, and regular storefront brought up.

## How to debug failed tests?

- You can view the videos in `/videos` to see where the test got stuck
- You can view snapshot diffs in `/snapshotDiffs` if your tests fail because of visual differences, they should help you to spot the differences
    - For example, looking at the following reported diff, the red highlighting should tell you what part of the image to focus on
      ![snapshot diff](./images/cypress-diff-entire-page.png)
      and then by closely analyzing it, you can even see which exact part has changed and why. For example here, the price of a specific payment method has changed to 1000.99
      ![snapshot diff detail](./images/cypress-diff-detail.png)
- You can log within your tests, though this is considerably harder than the methods above, as logging is not intuitive in cypress, however, you can read more in the [official docs](https://docs.cypress.io/api/commands/log)
- You can run the tests using the cypress interactive GUI. This is very helpful especially when dealing with complex bugs. Within the GUI, even a browser console is available. However, definitely read the [part about running your tests](#how-to-run-tests) and the [part about various gotchas you might face](#gotchas-when-running-tests).

## How to work with dynamic data?

In situations when you work with dynamic data, such as store opening hours, or created order numbers, which might be different each time you run the tests, it is good to find a way how to make this data static in order for the tests results to be consistent.

There are generally two ways to work with dynamic data which you could want to modify in order to work on a consistend UI:

### Modification of the incoming API request

This one is suitable for situations in which you have a client-side API request which you can intercept. This approach might be better, as it does not directly change the UI. For example, you can change the incoming order number to be `1234`, and test if the UI does display this number, which should be consistent with how the actual application behaves. If, on the other hand, you directly modify the UI using cypress (hardcode a heading to display `1234`), even if the logic of display the number is broken because of a bug, the UI will just show the number and your tests will not discover a bug related to data display. On the other hand, this approach with intercepting and modifying a request might be too complicated for some situations. Furthermore, it cannot be used (or in a very complicated manner) for SSR requests.

To intercept and modify an API request, you will need a code similar to the one below. There are no types provided, and the application types are by default not available in the cypress folder. Because of that, you will either have to ignore the types, or provide a pseudo support type.

**You have to call this intercept before your API call is made to correctly catch it.**

```ts
export const changeSomethingInApiResponses = () => {
    cy.intercept('POST', '/graphql/', (req) => {
        req.reply((response) => {
            if (response?.body?.data?.yourResponseObject?.someValue) {
                response.body.data.yourResponseObject.someValue = 'your value override';
            }
        });
    });
};
```

### Modification of the UI

If you cannot use intercepting because of some of the aforementioned reasons, such as the call happening on SSR, or if your data inconsistency is not caused by API requests in the first place, you can still stabilize your screenshots by manually modifying the UI. Keep in mind that this should be done as the last resort, as it effectively means that the tests are not actually testing what the user sees, but rather your hardcoded data. If, however, you find this necessary in a given scenario, you can use the provided helper method `changeElementText` to change an element's text, or copy the approach to do any similar thing.

As for the `changeElementText` method, it by default expects to be called right after the page is loaded after SSR, which is the reason why we wait for 200ms, in order to surpass the React hydration error. If you call this method in a different setting, you can save yourself 200ms for every call by setting `isRightAfterSSR` to `false`.

```ts
export const changeElementText = (selector: TIDs, newText: string, isRightAfterSSR = true) => {
    if (isRightAfterSSR) {
        cy.wait(200);
    }
    cy.getByTID([selector]).then((element) => {
        element.text(newText);
    });
};
```

You can also just hide the element using the [`blackout` parameter](#hidingcovering-parts-of-the-application-for-the-screenshot-blackout-parameter).

## How to debug and commit changes made to snapshots

When modifying your code, or the UI of your application, it is likely that you will deal with visual changes and will have to regenerate the cypress snapshots. In such scenario, you can run `run-acceptance-tests-regression` or `open-acceptance-tests-regression`, check the failed test's snapshot diffs if they mirror the expected changes, and then use `run-acceptance-tests-base` or `open-acceptance-tests-base` to regenerate the snapshots.

However, by doing this in a situation where your application is unstable (flaky), you expose yourself to the risk that the initial changes seen in the diff are different than the changes made to the real snapshot while running it in the `base` mode. Because of that, we suggest that you use the points below to effectively debug changes made to your snapshots, and also commit them in the correct shape to your git repo.

### Better snapshot git diff tools

The best thing you can do is to install a plugin that allows you to see highlighted pixel changes in your snapshots. If you work in standard environments, such as VS Code or PHP Storm, we suggest these plugins:

- for VS Code: [png-image-diff](https://marketplace.visualstudio.com/items?itemName=RayWiis.png-image-diff)
    - You can simply view the diff in the git tab in your IDE. There, you will see diffs similar to the one below, which clearly shows the changed pixels
    - ![VS Code diff tool](./images/vs-code-diff-tool.png)
- for PHP Storm: [Image Diff](https://plugins.jetbrains.com/plugin/12691-image-diff)
    - You can right-click the changed file, then select git, and show diff
    - ![PHP Storm diff tool](./images/php-storm-diff-tool.png)

### Commiting flow

By using tools such as those mentioned above, you can simply run cypress tests in the `base` mode, and then check the changed pixels. With this, you avoid the unnecessary step of running the tests in the `regression` mode, but still keep the option of checking exactly which parts of the application have changed.

## How to work with smoke tests

Smoke tests are a type of testing that quickly verifies the application's basic functionality. Our codebase uses smoke tests to ensure that all pages load without errors and meet basic expectations.

### Understanding smoke tests structure

Our smoke tests are located in the `cypress/smokeTests` directory, with the main implementation in `smokeTests.cy.ts`. These tests:

1. Check all defined routes in the application
2. Ensure pages load without JS errors or console errors
3. Verify specific elements or content for each page
4. Support both static and dynamic routes

The smoke tests utilize a configuration object called `filteredRoutes` that defines the behavior for each route:

```ts
const filteredRoutes: Record<string, RoutesForSmokeTestsType> = {
    // Example configuration for a route
    ['/customer/edit-profile']: {
        skip: false, // whether to skip this test
        logged: true, // whether the user needs to be logged in
        test: () => {
            // custom validation function
            checktHeadlineText('Edit profile');
        },
    },
    // more routes...
};
```

Each route configuration can have these properties:

- `skip`: Boolean to determine if the test should be skipped
- `logged`: Boolean to specify if the test requires a logged-in user
- `test`: Optional function that performs custom validation
- `loginCredentials`: Optional credentials for logged-in tests
- `params`: Optional parameters for dynamic routes

### Adding a new smoke test

To add a new smoke test for a route:

1. Identify the route you want to test
2. Add an entry to the `filteredRoutes` object in `smokeTests.cy.ts`
3. Configure the test options based on your requirements

Example of adding a new route to test:

```ts
['/my-new-page']: {
    skip: false,
    logged: false,
    test: () => {
        checktHeadlineText('My New Page');
        // or use other assertions
        cy.getByTID([TIDs.some_element]).should('be.visible');
    },
}
```

### Running smoke tests

To run smoke tests, don't forget to setup your Docker file with volumes correctly first, and then use the dedicated make command:

```sh
make run-smoke-tests
```

This command will properly set up the necessary environment and execute the smoke tests in a consistent manner.

### Maintaining smoke tests

When maintaining smoke tests, consider these best practices:

1. **Keep tests focused**: Each test should check one specific aspect of the page
2. **Handle dynamic content**: Use blackout techniques for elements with dynamic content
3. **Use robust selectors**: Prefer TIDs (test IDs) over CSS or XPath selectors
4. **Test both logged-in and anonymous states** when relevant
5. **Keep test configurations up-to-date** as routes change

If you need to update routes in your application, make sure to update:

1. The route configuration in your application (`config/routes.ts`)
2. The corresponding smoke test configuration in `smokeTests.cy.ts`

### Troubleshooting smoke tests

Common issues with smoke tests include:

1. **Missing route configuration**: If you see an error like "Missing smoke test configuration for route", add the route to the `filteredRoutes` object
2. **JS or console errors**: The tests detect and report JS errors and console.error calls
3. **Blank pages**: Tests will fail if the page is blank, showing relevant JS errors if present
4. **Dynamic content changing**: Use blackout techniques or adjust your tests to handle dynamic content

When a smoke test fails, the error message will indicate:

- The route that failed
- The type of error (JS error, console error, blank page, etc.)
- The specific assertion that failed

By analyzing these details, you can quickly identify and fix the issue.

## Filter and Sorting E2E Test Coverage

The storefront includes dedicated E2E tests for filter and sorting functionality that focus on integration scenarios that cannot be fully tested in unit tests.

### Test Strategy

The E2E tests follow a **minimal critical coverage** approach that focuses on integration points that unit tests cannot detect:

- **Integration Focus**: Tests multi-component state management and URL synchronization
- **Speed Optimized**: Fast execution for maximum critical coverage
- **Avoid Duplication**: Does not replicate edge cases already covered by comprehensive unit tests
- **Real Browser Behavior**: Tests actual user interactions in a browser environment

### Test Scenarios

#### 1. Price Filter + URL Persistence

Tests the complete price filtering workflow with URL synchronization:

- Applies price range filters
- Verifies URL parameter updates
- Tests persistence across page reloads
- Validates filter state restoration

#### 2. Multi-Filter Workflow

Tests complex filter combinations and their interactions:

- Combines price, brand, and parameter filters
- Verifies URL contains all active filters
- Tests interaction between different filter types

#### 3. Sort + Filter Integration

Tests sorting behavior with active filters using semantic selectors:

- Applies price filter first
- Uses test IDs to reliably select sort options
- Verifies filters persist when changing sort order
- Validates URL synchronization of both filters and sorting

**Implementation Example:**

```typescript
// Wait for sorting options to be present (deferred component)
cy.get('[data-tid^="blocks_sortingbar_option_"]').should('exist').first().click({ force: true });
```

This approach uses semantic selectors (test IDs) instead of fragile text-based selectors, making tests more reliable and maintainable across different locales.

#### 4. Filter Reset Workflow

Tests complete state reset across all filter types:

- Applies multiple filters
- Tests reset button functionality
- Verifies URL parameters are cleared
- Validates UI state after reset

### Custom Commands for Filter Testing

The E2E tests use custom commands to ensure consistent and reliable testing:

```typescript
// Custom command for price filter application
Cypress.Commands.add('applyPriceFilter', (minPrice: number, maxPrice: number) => {
    cy.getByTID([TIDs.filter_group_price_range_input_min]).clear().type(minPrice.toString());
    cy.getByTID([TIDs.filter_group_price_range_input_max]).clear().type(maxPrice.toString());
    cy.getByTID([TIDs.filter_group_price_apply_button]).click();
});

// Custom command for waiting for filter application
Cypress.Commands.add('waitForFilterApplication', () => {
    cy.waitForStableAndInteractiveDOM();
    cy.getByTID([TIDs.product_list_loading_indicator]).should('not.exist');
});
```

### Test Data and Setup

The E2E tests use:

- **Semantic Selectors (Test IDs)**: Tests use TIDs for reliable element selection that works across different locales and UI changes
    - Example: `[data-tid^="blocks_sortingbar_option_"]` for sort options
- **Locale-Independent Approach**: Test IDs remain stable regardless of translated text
- **Deferred Component Handling**: Tests account for dynamically loaded components with appropriate timeouts
- **URL Validation**: Ensures proper parameter synchronization across filter and sort operations
- **Visual Regression**: Screenshots validate UI state after filter operations (optional)

### Integration with Unit Tests

The E2E tests complement the comprehensive unit test suite by:

- **Testing Real Integration**: Validates component interaction in real browser environment
- **URL Synchronization**: Tests query parameter handling that unit tests cannot fully validate
- **GraphQL Integration**: Tests actual API calls and data flow
- **Multi-Component State**: Validates state management across multiple filter components

### Best Practices for Filter E2E Tests

1. **Focus on Integration**: Test scenarios that unit tests cannot cover
2. **Use Semantic Selectors (Test IDs)**: Always prefer TIDs over text-based or CSS selectors for reliability
    - ✅ Good: `cy.get('[data-tid^="blocks_sortingbar_option_"]')`
    - ❌ Bad: `cy.get('button').contains(/sort|order|price/i)`
3. **Avoid Text-Based Selectors**: Text changes with translations and UI updates
    - TIDs remain stable across locales and design changes
    - Text-based selectors like `.contains(/sort|price/i)` are fragile and locale-dependent
4. **Handle Deferred Components**: Wait for dynamically loaded components with appropriate timeouts
    - Example: Sorting bar uses deferred rendering (~450ms delay)
5. **Validate State Persistence**: Test URL parameters and page reload behavior
6. **Keep Tests Fast**: Focus on critical workflows to maintain CI performance
7. **Avoid Edge Case Duplication**: Let unit tests handle detailed edge cases
8. **Use Visual Regression**: Validate UI state with screenshots when needed
9. **Test Real User Workflows**: Simulate actual user behavior patterns
10. **Simplify When Possible**: Focus on the outcome (e.g., clicking sort options) rather than implementation details (e.g., button visibility logic)

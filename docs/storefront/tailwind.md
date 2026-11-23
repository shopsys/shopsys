# Tailwind CSS

For styling purposes, we use the [Tailwind CSS](https://tailwindcss.com/) framework.

When it's better to use other solutions (add rules to a CSS file or include in inline `style`) we don't restrict you, and you can use what you think is the best for your case.

## Header and footer themes

The storefront defaults to a dark header and a light footer. You can set each theme independently in `storefront/config/theme.ts`.
This example enables a light header and keeps the default footer.

```ts
export const HEADER_THEME: Theme = 'light';
export const FOOTER_THEME: Theme = 'light';
```

Either constant accepts `'light'` or `'dark'`. To customize a palette, edit the `--color-header-*` or `--color-footer-*` variables in `storefront/styles/theme.css`.
The light header overrides are under `[data-header-theme='light']` and the dark footer overrides are under `[data-footer-theme='dark']`.

If you use a custom header logo, the dark header loads `storefront/public/images/logo.svg` and the light header loads `storefront/public/images/logo-light.svg`. Choose artwork with enough contrast against the selected background.

## Theme colors

The colors live in `storefront/styles/theme.css` in two layers:

- palette scales `--color-<family>-<step>` with steps from 50 to 950, where step 500 is the default color of the family, lower steps are lighter and higher steps darker
- semantic tokens such as `--color-text-default`, `--color-background-dark` or `--color-button-primary-bg-default`, which reference the palette; components use only these tokens

The palette scales are generated from a few key colors in `FAMILIES` in `storefront/scripts/generateColorPalette.mjs`: `primary` (actions, links, the brand), `secondary` (by default the key colors of `primary`, so it follows a new primary color; set its own `keyColors` for a different hue), `neutral` (surfaces, borders, muted text and the dark surface, by default tinted by the hue of `primary`) and the state colors `red`, `orange` and `green`.
After you change a key color, regenerate the palette and the styles of the administration WYSIWYG in the storefront container:

```sh
pnpm run generate-color-palette
pnpm run compile-tailwind-for-admin
```

The first command rewrites only the palette lines in the `@theme` block of `theme.css` and keeps everything else, including overrides of palette variables in other selectors such as `[data-header-theme='light']`. Check the contrast of texts and buttons on the new colors, e.g. on the `/styleguide` page.
After you change `primary`, also set `PRIMARY_BUTTON_FILL` in `storefront/utils/colors/colors.ts` to the new `--color-primary-500`. Banners use it to pick a button that does not blend into the banner color.

## Radii

`--radius-base` in `storefront/styles/theme.css` sets the role radii `detail`, `control`, `card` and `surface`, and the component radii (`rounded-button`, `rounded-input`, `rounded-product-card`, …) follow the roles, so one value makes the whole storefront sharper or softer.

## Working with classNames

Sometimes, you need to implement a more complex logic than just putting a simple className string. Then we have two utilities: `twJoin` and `twMergeCustom` to help you solve this.

You can use `twJoin` in case you just want to split classNames into several groups for better readability.

```tsx
<div className={twJoin('w-8 text-red', 'hover:text-blue hover:scale-125')}>Hello world</div>
```

You can use `twMergeCustom` if you need to conditionally render classNames or combine static classNames with classNames from the props. Here is a simplified example of a usual use-case.

```tsx
<div className={twMergeCustom('text-black', isWithError && 'text-red', props.className)}>Hello world</div>
```

## Usage of Tailwind classes outside of className prop

Adding these lines to the user settings in your IDE is unnecessary but highly recommended.

```json
  "tailwindCSS.experimental.classRegex": [
    ["TwClass \\=([^;]*);", "'([^']*)'"],
    ["TwClass \\=([^;]*);", "\"([^\"]*)\""],
    ["TwClass \\=([^;]*);", "\\`([^\\`]*)\\`"]
  ]
```

This allows you to use Tailwind IntelliSense also in variables (not only in `className` props). The name of the variable needs to consist of the `TwClass` string (like `childrenTwClass`). It is useful for several cases:

- When you have to pass multiple classNames to a component. For example `className` for a wrapper and at the same time `className` for a child component in a loop.

```tsx
const simpleNavigationItemTwClass = 'lg:justify-center text-center'

<SimpleNavigation
  listedItems={readyCategorySeoMixLinks}
  className="mb-5"
  itemClassName={simpleNavigationItemTwClass}
/>
```

- You have multiple places where you need to use the same `className` or to export the variable.

```tsx
const sharedTwClass = 'lg:justify-center text-center'

<ComponentFirst className={sharedTwClass}>
<ComponentSecond className={sharedTwClass}>
```

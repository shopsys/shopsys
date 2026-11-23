import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { StyleguideCode, StyleguideSubSection } from './StyleguideElements';
import { ThemeColorBlock, ThemeColorFamily } from './themeColors';

const resolveColorValue = (colorValue: string, colorValues: Record<string, string>, depth = 0): string => {
    // prevent infinite recursion
    if (depth > 10 || !colorValue.startsWith('var(--color-')) {
        return colorValue;
    }

    // extract variable name from var(--color-primary-500) to primary-500
    const variableName = colorValue.replace('var(--color-', '').replace(')', '');
    const referencedColor = colorValues[variableName] as string | undefined;

    return referencedColor ? resolveColorValue(referencedColor, colorValues, depth + 1) : colorValue;
};

const getBlockColorValues = (block: ThemeColorBlock): Record<string, string> =>
    Object.fromEntries(block.families.flatMap((family) => family.colors.map((color) => [color.name, color.value])));

/**
 * The colors each block resolves its references against: the base tokens, and inside an override block also its
 * own overrides, so an override never changes how a base token resolves.
 */
const getScopedColorValues = (themeColorBlocks: ThemeColorBlock[]) => {
    const baseColorValues: Record<string, string> = Object.assign(
        {},
        ...themeColorBlocks.filter((block) => !block.isOverride).map(getBlockColorValues),
    );

    return themeColorBlocks.map((block) =>
        block.isOverride ? { ...baseColorValues, ...getBlockColorValues(block) } : baseColorValues,
    );
};

/**
 * Tailwind emits a theme variable only when a utility or another variable uses it,
 * so a token missing from the page styles is not used anywhere in the storefront.
 */
const getUnusedColorNames = (colorNames: string[]) => {
    const rootStyle = window.getComputedStyle(document.documentElement);

    return colorNames.filter((colorName) => !rootStyle.getPropertyValue(`--color-${colorName}`).trim());
};

// #rrggbbaa with an alpha below ff
const isTranslucentColor = (colorValue: string) => /^#[0-9a-f]{6}(?!ff)[0-9a-f]{2}$/i.test(colorValue);

// half light, half dark, so a translucent white or black stays visible
const TRANSLUCENT_SWATCH_BACKDROP = 'linear-gradient(90deg, #ffffff 50%, #25283d 50%)';

// the usual sign of a transparent color
const TRANSPARENCY_CHECKERBOARD_STYLE = {
    backgroundImage: 'repeating-conic-gradient(#e3e5e7 0 25%, #ffffff 0 50%)',
    backgroundSize: '12px 12px',
};

// drawn over the fill, so even a white swatch keeps its edge
const SWATCH_OUTLINE_CLASS_NAME =
    'relative after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-black/10 after:ring-inset';

type StyleguideColorsProps = { themeColorBlocks: ThemeColorBlock[] };

export const StyleguideColors: FC<StyleguideColorsProps> = ({ themeColorBlocks }) => {
    const scopedColorValues = useMemo(() => getScopedColorValues(themeColorBlocks), [themeColorBlocks]);
    const colorNames = useMemo(
        () => [...new Set(scopedColorValues.flatMap((colorValues) => Object.keys(colorValues)))],
        [scopedColorValues],
    );
    const [unusedColorNames, setUnusedColorNames] = useState<string[]>([]);

    useEffect(() => {
        setUnusedColorNames(getUnusedColorNames(colorNames));
    }, [colorNames]);

    return (
        <>
            <p className="text-sm">
                {unusedColorNames.length} of {colorNames.length} tokens are marked{' '}
                <StyleguideCode>unused</StyleguideCode>: no utility or other token uses them, so Tailwind leaves them
                out of the CSS.
            </p>

            {themeColorBlocks.map((block, blockIndex) => (
                <StyleguideColorBlock
                    key={block.title}
                    block={block}
                    colorValues={scopedColorValues[blockIndex]}
                    unusedColorNames={unusedColorNames}
                />
            ))}
        </>
    );
};

type StyleguideColorBlockProps = {
    block: ThemeColorBlock;
    colorValues: Record<string, string>;
    unusedColorNames: string[];
};

// a palette block is a few short strips and stays open, the long lists of semantic tokens open on demand
const StyleguideColorBlock: FC<StyleguideColorBlockProps> = ({ block, colorValues, unusedColorNames }) => {
    const isInPaletteBlock = isPaletteBlock(block);

    const blockFamilies = (
        <div className="flex flex-col gap-6">
            {block.families.map((family) => (
                <StyleguideColorFamily
                    key={family.name}
                    colorValues={colorValues}
                    family={family}
                    isInPaletteBlock={isInPaletteBlock}
                    unusedColorNames={unusedColorNames}
                />
            ))}
        </div>
    );

    if (isInPaletteBlock) {
        return <StyleguideSubSection title={block.title}>{blockFamilies}</StyleguideSubSection>;
    }

    return <StyleguideTokenBlock block={block}>{blockFamilies}</StyleguideTokenBlock>;
};

type StyleguideTokenBlockProps = { block: ThemeColorBlock };

const StyleguideTokenBlock: FC<StyleguideTokenBlockProps> = ({ block, children }) => {
    const tokenCount = block.families.reduce((count, family) => count + family.colors.length, 0);

    return (
        <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card bg-background-more px-5 py-4 transition-colors hover:bg-background-most [&::-webkit-details-marker]:hidden">
                <div className="flex flex-wrap items-baseline gap-x-3">
                    <h3 className="text-xl">{block.title}</h3>
                    <span className="text-sm text-text-less">
                        {tokenCount} {tokenCount === 1 ? 'token' : 'tokens'}
                    </span>
                </div>
                <ArrowIcon className="size-6 shrink-0 transition-transform group-open:rotate-180" />
            </summary>

            <div className="pt-6">{children}</div>
        </details>
    );
};

type StyleguideColorFamilyProps = {
    family: ThemeColorFamily;
    colorValues: Record<string, string>;
    unusedColorNames: string[];
};

// a palette family is a scale of numbered steps (primary-50 … primary-950), shown as one row like the Tailwind palette
const PALETTE_STEP_NAME = /^[a-z-]+-(\d{2,3})$/;

const getPaletteSteps = (family: ThemeColorFamily) => {
    const steps = family.colors.map((color) => color.name.match(PALETTE_STEP_NAME)?.[1]);
    const isPalette = steps.length > 2 && steps.every((step) => step !== undefined);

    return isPalette ? (steps as string[]) : null;
};

// a block with a palette scale, like the neutrals together with base-black and base-white
const isPaletteBlock = (block: ThemeColorBlock) => block.families.some((family) => getPaletteSteps(family) !== null);

type StyleguideColorFamilyInBlockProps = StyleguideColorFamilyProps & { isInPaletteBlock: boolean };

const StyleguideColorFamily: FC<StyleguideColorFamilyInBlockProps> = ({
    colorValues,
    family,
    isInPaletteBlock,
    unusedColorNames,
}) => {
    const paletteSteps = getPaletteSteps(family);

    if (paletteSteps) {
        return <StyleguidePaletteScale colorValues={colorValues} family={family} steps={paletteSteps} />;
    }

    if (isInPaletteBlock) {
        return <StyleguidePaletteSwatches colorValues={colorValues} family={family} />;
    }

    return <StyleguideTokenFamily colorValues={colorValues} family={family} unusedColorNames={unusedColorNames} />;
};

type StyleguidePaletteScaleProps = {
    family: ThemeColorFamily;
    colorValues: Record<string, string>;
    steps: string[];
};

// one continuous strip reads as a scale; the exact values are on demand, so a long palette stays short
const StyleguidePaletteScale: FC<StyleguidePaletteScaleProps> = ({ colorValues, family, steps }) => {
    const resolvedValues = family.colors.map((color) => resolveColorValue(color.value, colorValues));
    // a scale of translucent white is made for dark surfaces, so the whole strip lies on one
    const isTranslucentScale = resolvedValues.every(isTranslucentColor);

    return (
        <div className="flex flex-col gap-2">
            <p className="font-semibold text-sm">
                {family.name}
                {isTranslucentScale && <span className="ml-2 font-normal text-text-less">on the dark surface</span>}
            </p>

            <div
                className={twJoin(
                    'flex h-14 overflow-hidden rounded-control',
                    SWATCH_OUTLINE_CLASS_NAME,
                    isTranslucentScale && 'bg-background-dark',
                )}
            >
                {family.colors.map((color, index) => (
                    <span
                        key={color.name}
                        className="flex-1"
                        title={`${color.name} · ${resolvedValues[index]}`}
                        style={{
                            backgroundImage:
                                !isTranslucentScale && isTranslucentColor(resolvedValues[index])
                                    ? TRANSLUCENT_SWATCH_BACKDROP
                                    : undefined,
                        }}
                    >
                        <span className="block size-full" style={{ backgroundColor: resolvedValues[index] }} />
                    </span>
                ))}
            </div>

            <div className="flex text-text-less text-xs tabular-nums">
                {steps.map((step) => (
                    <span key={step} className="flex-1 text-center">
                        {step}
                    </span>
                ))}
            </div>

            <details className="text-xs">
                <summary className="w-fit cursor-pointer text-text-less">Values</summary>

                <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
                    {family.colors.map((color, index) => (
                        <Fragment key={color.name}>
                            <dt className="font-mono">{color.name}</dt>
                            <dd className="truncate font-mono text-text-less">{resolvedValues[index]}</dd>
                        </Fragment>
                    ))}
                </dl>
            </details>
        </div>
    );
};

type StyleguidePaletteSwatchesProps = {
    family: ThemeColorFamily;
    colorValues: Record<string, string>;
};

// the single colors beside the scales, such as base-black and base-white, in the look of the scales
const StyleguidePaletteSwatches: FC<StyleguidePaletteSwatchesProps> = ({ colorValues, family }) => (
    <div className="flex flex-col gap-2">
        <p className="font-semibold text-sm">{family.name}</p>

        <div className="grid grid-cols-3 gap-4 sm:flex sm:flex-wrap">
            {family.colors.map((color) => (
                <StyleguidePaletteSwatch
                    key={color.name}
                    name={getNameInFamily(family, color.name)}
                    value={resolveColorValue(color.value, colorValues)}
                />
            ))}
        </div>
    </div>
);

// base-black reads as black under its family name
const getNameInFamily = (family: ThemeColorFamily, colorName: string) =>
    colorName.startsWith(`${family.name}-`) ? colorName.slice(family.name.length + 1) : colorName;

type StyleguidePaletteSwatchProps = { name: string; value: string };

const StyleguidePaletteSwatch: FC<StyleguidePaletteSwatchProps> = ({ name, value }) => (
    <figure className="flex min-w-0 flex-col gap-1.5 sm:w-40">
        <span
            className={twJoin('block h-14 overflow-hidden rounded-control', SWATCH_OUTLINE_CLASS_NAME)}
            style={isTranslucentColor(value) ? TRANSPARENCY_CHECKERBOARD_STYLE : undefined}
        >
            <span className="block size-full" style={{ backgroundColor: value }} />
        </span>

        <figcaption className="flex flex-col">
            <span className="font-semibold text-sm">{name}</span>
            <span className="text-text-less text-xs tabular-nums">{value}</span>
        </figcaption>
    </figure>
);

const StyleguideTokenFamily: FC<StyleguideColorFamilyProps> = ({ colorValues, family, unusedColorNames }) => (
    <div className="flex flex-col gap-2">
        <p className="font-semibold text-text-less text-xs uppercase tracking-wider">{family.name}</p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {family.colors.map((color) => (
                <StyleguideColorSwatch
                    key={color.name}
                    isUnused={unusedColorNames.includes(color.name)}
                    name={color.name}
                    resolvedValue={resolveColorValue(color.value, colorValues)}
                    value={color.value}
                />
            ))}
        </div>
    </div>
);

type StyleguideColorSwatchProps = {
    isUnused: boolean;
    name: string;
    value: string;
    resolvedValue: string;
};

const StyleguideColorSwatch: FC<StyleguideColorSwatchProps> = ({ isUnused, name, resolvedValue, value }) => {
    const isReference = value !== resolvedValue;
    const referencedName = value.replace('var(--color-', '').replace(')', '');
    const valueDescription = isReference ? `→ ${referencedName} · ${resolvedValue}` : value;
    const swatchBackdrop = isTranslucentColor(resolvedValue) ? TRANSLUCENT_SWATCH_BACKDROP : undefined;

    return (
        <div className="flex items-center gap-3 rounded-control border border-border-less p-2">
            <span
                className="size-10 shrink-0 overflow-hidden rounded-detail border border-border-less"
                style={{ backgroundImage: swatchBackdrop }}
            >
                <span className="block size-full" style={{ backgroundColor: resolvedValue }} />
            </span>

            <span className="flex min-w-0 flex-col text-xs">
                <span className="flex min-w-0 items-center gap-1.5">
                    <code className="truncate font-semibold" title={name}>
                        {name}
                    </code>
                    {isUnused && (
                        <span className="shrink-0 rounded-detail bg-background-warning px-1 font-semibold text-[10px] uppercase">
                            unused
                        </span>
                    )}
                </span>
                <span className="truncate text-text-less" title={value}>
                    {valueDescription}
                </span>
            </span>
        </div>
    );
};

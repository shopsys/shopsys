import { useEffect, useMemo, useState } from 'react';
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
                <StyleguideSubSection key={block.title} title={block.title}>
                    <div className="flex flex-col gap-6">
                        {block.families.map((family) => (
                            <StyleguideColorFamily
                                key={family.name}
                                colorValues={scopedColorValues[blockIndex]}
                                family={family}
                                unusedColorNames={unusedColorNames}
                            />
                        ))}
                    </div>
                </StyleguideSubSection>
            ))}
        </>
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

const StyleguideColorFamily: FC<StyleguideColorFamilyProps> = ({ colorValues, family, unusedColorNames }) => {
    const paletteSteps = getPaletteSteps(family);

    if (paletteSteps) {
        return <StyleguidePaletteScale colorValues={colorValues} family={family} steps={paletteSteps} />;
    }

    return <StyleguideTokenFamily colorValues={colorValues} family={family} unusedColorNames={unusedColorNames} />;
};

type StyleguidePaletteScaleProps = {
    family: ThemeColorFamily;
    colorValues: Record<string, string>;
    steps: string[];
};

const StyleguidePaletteScale: FC<StyleguidePaletteScaleProps> = ({ colorValues, family, steps }) => (
    <div className="flex flex-col gap-2 lg:grid lg:grid-cols-[8rem_minmax(0,1fr)] lg:items-start lg:gap-4">
        <p className="text-sm font-semibold lg:pt-3">{family.name}</p>

        <div className="grid grid-cols-6 gap-x-2 gap-y-3 sm:grid-cols-11">
            {family.colors.map((color, index) => {
                const resolvedValue = resolveColorValue(color.value, colorValues);

                return (
                    <div key={color.name} className="flex min-w-0 flex-col gap-1.5">
                        <span
                            className="aspect-square w-full overflow-hidden rounded-md ring-1 ring-black/10 ring-inset sm:aspect-[4/3]"
                            style={{
                                backgroundImage: isTranslucentColor(resolvedValue)
                                    ? TRANSLUCENT_SWATCH_BACKDROP
                                    : undefined,
                            }}
                            title={`${color.name} · ${resolvedValue}`}
                        >
                            <span className="block size-full" style={{ backgroundColor: resolvedValue }} />
                        </span>
                        <span className="flex flex-col text-[11px] leading-4">
                            <span className="font-semibold">{steps[index]}</span>
                            <code className="text-text-less truncate">{resolvedValue}</code>
                        </span>
                    </div>
                );
            })}
        </div>
    </div>
);

const StyleguideTokenFamily: FC<StyleguideColorFamilyProps> = ({ colorValues, family, unusedColorNames }) => (
    <div className="flex flex-col gap-2">
        <p className="text-text-less text-xs font-semibold tracking-wider uppercase">{family.name}</p>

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
        <div className="border-border-less flex items-center gap-3 rounded-lg border p-2">
            <span
                className="border-border-less size-10 shrink-0 overflow-hidden rounded-md border"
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
                        <span className="bg-background-warning shrink-0 rounded-sm px-1 text-[10px] font-semibold uppercase">
                            unused
                        </span>
                    )}
                </span>
                <span className="text-text-less truncate" title={value}>
                    {valueDescription}
                </span>
            </span>
        </div>
    );
};

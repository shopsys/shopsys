import { useEffect, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import {
    StyleguideCode,
    StyleguideMatrix,
    StyleguideMatrixLabel,
    StyleguidePreview,
    StyleguideSubSection,
} from './StyleguideElements';

type TypeScaleStep = {
    name: string;
    role: string;
    // listed in full, so Tailwind generates them
    className: string;
    sample: string;
};

// headings are shown by their class, the tag of the same level looks the same
const TYPE_SCALE: TypeScaleStep[] = [
    { name: 'h1', role: 'Page title', className: 'h1', sample: 'Page title' },
    { name: 'h2', role: 'Section heading', className: 'h2', sample: 'Section heading' },
    { name: 'h3', role: 'Block heading', className: 'h3', sample: 'Block heading' },
    { name: 'h4', role: 'Card and panel heading', className: 'h4', sample: 'Card and panel heading' },
    { name: 'h5', role: 'Small heading', className: 'h5', sample: 'Small heading' },
    { name: 'h6', role: 'Smallest heading', className: 'h6', sample: 'Smallest heading' },
    { name: 'text-md', role: 'Body text', className: 'text-md', sample: 'Body text for reading' },
    { name: 'text-sm', role: 'Supporting text', className: 'text-sm', sample: 'Hints and dense layouts' },
    { name: 'text-xs', role: 'Captions', className: 'text-xs', sample: 'Captions, badges and small print' },
];

// next/font names a family like '__Raleway_3c8a12' or 'Raleway Fallback'
const getFontFamilyName = (fontFamily: string) =>
    (fontFamily.split(',')[0] ?? '')
        .replace(/['"]/g, '')
        .replace(/^_+/, '')
        .replace(/_[0-9a-f]+$/i, '')
        .trim();

const formatPixels = (value: string) => (value.endsWith('px') ? `${Math.round(parseFloat(value))} px` : value);

type MeasuredTypeStyle = { fontSize: string; lineHeight: string; fontWeight: string; fontFamily: string };

const measureTypeStyle = (specimen: Element): MeasuredTypeStyle => {
    const style = window.getComputedStyle(specimen);

    return {
        fontSize: formatPixels(style.fontSize),
        lineHeight: formatPixels(style.lineHeight),
        fontWeight: style.fontWeight,
        fontFamily: getFontFamilyName(style.fontFamily),
    };
};

const TYPE_SCALE_COLUMNS = ['Token', 'Specimen', 'Size', 'Line height', 'Weight', 'Font'];

const getTypeScaleRow = (step: TypeScaleStep, measuredStyle: MeasuredTypeStyle | undefined) => ({
    label: <StyleguideMatrixLabel hint={step.role} name={step.name} />,
    cells: [
        <p key="specimen" data-type-specimen className={twJoin('whitespace-nowrap', step.className)}>
            {step.sample}
        </p>,
        <span key="size" className="text-text-less tabular-nums">
            {measuredStyle?.fontSize ?? '–'}
        </span>,
        <span key="line-height" className="text-text-less tabular-nums">
            {measuredStyle?.lineHeight ?? '–'}
        </span>,
        <span key="weight" className="text-text-less tabular-nums">
            {measuredStyle?.fontWeight ?? '–'}
        </span>,
        <span key="font" className="text-text-less">
            {measuredStyle?.fontFamily ?? '–'}
        </span>,
    ],
});

/**
 * Measures every specimen in the returned ref in the browser, so the shown values follow the theme, a project's
 * overrides and the current breakpoint.
 */
const useMeasuredSpecimens = () => {
    const specimensRef = useRef<HTMLDivElement>(null);
    const [measuredStyles, setMeasuredStyles] = useState<MeasuredTypeStyle[]>([]);

    const measureSpecimens = () => {
        if (specimensRef.current) {
            setMeasuredStyles(
                Array.from(specimensRef.current.querySelectorAll('[data-type-specimen]'), measureTypeStyle),
            );
        }
    };

    const followWindowSize = () => {
        measureSpecimens();
        window.addEventListener('resize', measureSpecimens);

        return () => window.removeEventListener('resize', measureSpecimens);
    };

    useEffect(followWindowSize, []);

    return { specimensRef, measuredStyles };
};

const StyleguideTypeScale: FC = () => {
    const { specimensRef, measuredStyles } = useMeasuredSpecimens();

    return (
        <div ref={specimensRef}>
            <StyleguideMatrix
                columns={TYPE_SCALE_COLUMNS}
                rows={TYPE_SCALE.map((step, index) => getTypeScaleRow(step, measuredStyles[index]))}
            />
        </div>
    );
};

// a weight is picked by the role of the text, so a project tunes a role in styles/theme.css in one place
const WEIGHT_ROLES = [
    { role: 'font-heading', fontClassName: 'font-secondary', usage: 'Headings h1–h6' },
    { role: 'font-action', fontClassName: 'font-secondary', usage: 'Buttons and the CMS button' },
    { role: 'font-product-name', fontClassName: 'font-default', usage: 'Product names' },
    { role: 'font-price', fontClassName: 'font-default', usage: 'Prices' },
] as const;

const getWeightRow = (
    { role, fontClassName, usage }: (typeof WEIGHT_ROLES)[number],
    measuredStyle: MeasuredTypeStyle | undefined,
) => ({
    label: <StyleguideMatrixLabel name={role} />,
    cells: [
        <StyleguideCode key="font">{fontClassName}</StyleguideCode>,
        <span key="weight" className="tabular-nums">
            {measuredStyle?.fontWeight ?? '–'}
        </span>,
        <span key="example" data-type-specimen className={`${fontClassName} ${role}`}>
            {usage}
        </span>,
    ],
});

const StyleguideWeightRoles: FC = () => {
    const { specimensRef, measuredStyles } = useMeasuredSpecimens();

    return (
        <div ref={specimensRef}>
            <StyleguideMatrix
                columns={['Role', 'Font', 'Weight', 'Example']}
                rows={WEIGHT_ROLES.map((weightRole, index) => getWeightRow(weightRole, measuredStyles[index]))}
            />
        </div>
    );
};

export const StyleguideTypography: FC = () => (
    <>
        <StyleguideSubSection
            description="Headings use the secondary font, text the default font. Use the tag for the document outline and the class when the text only looks like a heading. Resize the window to see the sizes change at the lg breakpoint."
            title="Type scale"
        >
            <StyleguideTypeScale />
        </StyleguideSubSection>

        <StyleguideSubSection
            description="Only 400 (text and values), 600 and 700 are loaded. Text without a role is 400, navigation, menus, tags and labels use font-semibold, and these roles set the rest."
            title="Weights"
        >
            <StyleguideWeightRoles />
        </StyleguideSubSection>

        <StyleguideSubSection
            description="A label names a group or adds a detail; it is not a heading, so it keeps the text font and is never written in capitals."
            title="Labels"
        >
            <StyleguidePreview className="flex flex-col gap-3">
                <p className="font-semibold text-sm">
                    Group label (font-semibold text-sm), e.g. a filter group or Quick links
                </p>
                <p className="text-sm text-text-less">
                    Supporting label (text-sm text-text-less), e.g. a company name or a role
                </p>
            </StyleguidePreview>
        </StyleguideSubSection>

        <StyleguideSubSection title="Body text">
            <StyleguidePreview className="flex max-w-3xl flex-col gap-3">
                <p>
                    Regular paragraph. Lorem ipsum, dolor sit amet consectetur adipisicing elit. Tempora consectetur at
                    necessitatibus obcaecati optio quas dicta debitis et quod provident harum, voluptatem perferendis
                    ullam soluta temporibus corrupti, alias velit nobis.
                </p>
                <p className="text-sm">
                    Small text (text-sm) for supporting information, hints and dense layouts such as tables or cards.
                </p>
            </StyleguidePreview>
        </StyleguideSubSection>
    </>
);

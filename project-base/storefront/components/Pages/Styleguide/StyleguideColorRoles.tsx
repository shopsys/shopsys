import { useEffect, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { getContrastLevel, getContrastRatio, RgbColor } from './colorContrast';
import { StyleguideSubSection } from './StyleguideElements';

type ColorRole = {
    text: string;
    surface: string;
    usage: string;
    isDarkSurface?: boolean;
    // listed in full, so Tailwind generates them
    className: string;
};

const COLOR_ROLES: ColorRole[] = [
    {
        text: 'text-default',
        surface: 'background-default',
        usage: 'Body text and headings',
        className: 'bg-background-default text-text-default',
    },
    {
        text: 'text-less',
        surface: 'background-default',
        usage: 'Supporting text, hints and captions',
        className: 'bg-background-default text-text-less',
    },
    {
        text: 'text-accent',
        surface: 'background-default',
        usage: 'Links and the current item',
        className: 'bg-background-default text-text-accent',
    },
    {
        text: 'text-default',
        surface: 'background-more',
        usage: 'Text on a quiet panel',
        className: 'bg-background-more text-text-default',
    },
    {
        text: 'text-success',
        surface: 'background-default',
        usage: 'Confirmations',
        className: 'bg-background-default text-text-success',
    },
    {
        text: 'text-warning',
        surface: 'background-default',
        usage: 'Warnings',
        className: 'bg-background-default text-text-warning',
    },
    {
        text: 'text-error',
        surface: 'background-default',
        usage: 'Errors and invalid fields',
        className: 'bg-background-default text-text-error',
    },
    {
        text: 'text-inverted',
        surface: 'background-brand',
        isDarkSurface: true,
        usage: 'Text on the brand color',
        className: 'bg-background-brand text-text-inverted',
    },
    {
        text: 'text-inverted',
        surface: 'background-dark',
        isDarkSurface: true,
        usage: 'Text on the dark surface',
        className: 'bg-background-dark text-text-inverted',
    },
];

/**
 * Computed colors can come in any CSS color syntax (oklch from the palette), so a 1×1 canvas converts them to sRGB.
 */
const createRgbReader = () => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    return (color: string): RgbColor | null => {
        if (!context) {
            return null;
        }

        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

        return [red, green, blue];
    };
};

const measureContrastRatios = (tiles: HTMLElement[]) => {
    const readRgb = createRgbReader();

    return tiles.map((tile) => {
        const style = window.getComputedStyle(tile);
        const textColor = readRgb(style.color);
        const surfaceColor = readRgb(style.backgroundColor);

        return textColor && surfaceColor ? getContrastRatio(textColor, surfaceColor) : null;
    });
};

const formatContrastRatio = (contrastRatio: number) => `${contrastRatio.toFixed(1)}:1`;

/**
 * Text colors on the surfaces they are meant for, with the contrast measured in the browser, so the numbers always
 * match the current theme.
 */
export const StyleguideColorRoles: FC = () => {
    const tilesRef = useRef<HTMLUListElement>(null);
    const [contrastRatios, setContrastRatios] = useState<(number | null)[]>([]);

    const measureTiles = () => {
        if (tilesRef.current) {
            setContrastRatios(measureContrastRatios(Array.from(tilesRef.current.querySelectorAll('[data-role-tile]'))));
        }
    };

    useEffect(measureTiles, []);

    return (
        <StyleguideSubSection
            description="Use a text color only on the surface it is listed with. Contrast is measured from the rendered colors."
            title="Text on surfaces"
        >
            <ul ref={tilesRef} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {COLOR_ROLES.map((role, index) => (
                    <StyleguideColorRoleTile
                        key={`${role.text}-${role.surface}`}
                        contrastRatio={contrastRatios[index] ?? null}
                        role={role}
                    />
                ))}
            </ul>
        </StyleguideSubSection>
    );
};

type StyleguideColorRoleTileProps = {
    role: ColorRole;
    contrastRatio: number | null;
};

const StyleguideColorRoleTile: FC<StyleguideColorRoleTileProps> = ({ contrastRatio, role }) => (
    <li className="flex flex-col gap-3">
        <div
            data-role-tile
            className={twJoin(
                'rounded-card flex h-28 items-end justify-between p-4 ring-1 ring-black/10 ring-inset',
                role.className,
            )}
        >
            <span className="font-heading font-secondary text-4xl leading-tight">Aa</span>
            {contrastRatio !== null && (
                <span
                    className={twJoin(
                        'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                        role.isDarkSurface ? 'bg-white-alpha-500' : 'bg-background-more',
                    )}
                >
                    {getContrastLevel(contrastRatio)} {formatContrastRatio(contrastRatio)}
                </span>
            )}
        </div>

        <div className="flex flex-col text-sm">
            <span className="font-semibold">
                {role.text} on {role.surface}
            </span>
            <span className="text-text-less">{role.usage}</span>
        </div>
    </li>
);

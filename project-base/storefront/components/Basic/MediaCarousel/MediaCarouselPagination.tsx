import { useLayoutEffect, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { clamp } from 'utils/numbers/clamp';

type MediaCarouselPaginationProps = {
    itemCount: number;
    selectedIndex: number;
    variant?: PaginationVariant;
};

type PaginationVariant = 'default' | 'prominent';
type DotSize = 'hidden' | 'small' | 'medium' | 'regular';
type DotAppearance = DotSize | 'selected';

const REGULAR_DOT_COUNT = 3;

const VARIANT_CLASS_NAMES: Record<
    PaginationVariant,
    { track: string; idleDotColor: string; slot: Record<DotAppearance, string>; dot: Record<DotAppearance, string> }
> = {
    default: {
        track: 'h-2 w-18',
        idleDotColor: 'bg-icon-less/40',
        slot: { selected: 'w-3', regular: 'w-3', medium: 'w-2.5', small: 'w-2', hidden: 'w-0' },
        dot: { selected: 'size-2', regular: 'size-2', medium: 'size-1.5', small: 'size-1', hidden: 'size-0' },
    },
    prominent: {
        track: 'h-2.5 w-28',
        idleDotColor: 'bg-icon-less/70',
        slot: { selected: 'w-8.5', regular: 'w-4', medium: 'w-3.25', small: 'w-2.5', hidden: 'w-0' },
        dot: { selected: 'h-2.5 w-7', regular: 'size-2.5', medium: 'size-2', small: 'size-1.25', hidden: 'size-0' },
    },
};

const normalizeRegularDotStartIndex = (index: number, itemCount: number) =>
    clamp(index, 0, Math.max(itemCount - REGULAR_DOT_COUNT, 0));

const getDotSize = (index: number, regularDotStartIndex: number): DotSize => {
    const distanceFromRegularDots = Math.max(
        regularDotStartIndex - index,
        index - (regularDotStartIndex + REGULAR_DOT_COUNT - 1),
        0,
    );

    if (distanceFromRegularDots === 0) {
        return 'regular';
    }

    if (distanceFromRegularDots === 1) {
        return 'medium';
    }

    if (distanceFromRegularDots === 2) {
        return 'small';
    }

    return 'hidden';
};

export const MediaCarouselPagination: FC<MediaCarouselPaginationProps> = ({
    itemCount,
    selectedIndex,
    variant = 'default',
}) => {
    const [regularDotStartIndex, setRegularDotStartIndex] = useState(() =>
        normalizeRegularDotStartIndex(selectedIndex - 1, itemCount),
    );

    useLayoutEffect(() => {
        setRegularDotStartIndex((currentRegularDotStartIndex) => {
            const normalizedCurrentStartIndex = normalizeRegularDotStartIndex(currentRegularDotStartIndex, itemCount);

            if (selectedIndex < normalizedCurrentStartIndex) {
                return normalizeRegularDotStartIndex(selectedIndex, itemCount);
            }

            if (selectedIndex >= normalizedCurrentStartIndex + REGULAR_DOT_COUNT) {
                return normalizeRegularDotStartIndex(selectedIndex - REGULAR_DOT_COUNT + 1, itemCount);
            }

            return normalizedCurrentStartIndex;
        });
    }, [itemCount, selectedIndex]);

    const variantClassNames = VARIANT_CLASS_NAMES[variant];
    const dotIndexes = Array.from({ length: itemCount }, (_, index) => index);

    return (
        <div aria-hidden="true" className={twJoin('overflow-hidden', variantClassNames.track)}>
            <div className="flex h-full items-center justify-center">
                {dotIndexes.map((index) => {
                    const isSelected = index === selectedIndex;
                    const dotAppearance = isSelected ? 'selected' : getDotSize(index, regularDotStartIndex);

                    return (
                        <span
                            key={index}
                            className={twJoin(
                                'flex h-full shrink-0 items-center justify-center transition-all duration-200 ease-out motion-reduce:transition-none',
                                variantClassNames.slot[dotAppearance],
                            )}
                        >
                            <span
                                className={twJoin(
                                    'rounded-full transition-all duration-200 ease-out motion-reduce:transition-none',
                                    isSelected ? 'bg-background-accent' : variantClassNames.idleDotColor,
                                    variantClassNames.dot[dotAppearance],
                                )}
                            />
                        </span>
                    );
                })}
            </div>
        </div>
    );
};

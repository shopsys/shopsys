import { useId } from 'react';
import { twJoin } from 'tailwind-merge';
import { AUTOCOMPLETE_CHIP_ROW_TW_CLASS } from './constants';

const LIST_TW_CLASS = {
    products: 'vl:gap-2 flex flex-col gap-4',
    entities: twJoin(AUTOCOMPLETE_CHIP_ROW_TW_CLASS, 'vl:flex-col vl:gap-0'),
    logos: twJoin(AUTOCOMPLETE_CHIP_ROW_TW_CLASS, 'vl:grid vl:grid-cols-3'),
};

type AutocompleteSectionProps = {
    title: string;
    tid?: string;
    /**
     * Products are rows everywhere. Entities (categories and articles) and logos (brands) scroll in one row on a phone;
     * from the desktop up, entities are rows and logos are tiles in three columns.
     */
    variant?: keyof typeof LIST_TW_CLASS;
};

export const AutocompleteSection: FC<AutocompleteSectionProps> = ({
    title,
    tid,
    variant = 'products',
    className,
    children,
}) => {
    const headingId = useId();

    return (
        <section aria-labelledby={headingId} className={className} data-tid={tid}>
            <h2
                id={headingId}
                className={twJoin(
                    'font-secondary text-text-default vl:mb-3 text-sm font-semibold',
                    variant === 'products' ? 'mb-3' : 'mb-2',
                )}
            >
                {title}
            </h2>

            <ul className={LIST_TW_CLASS[variant]}>{children}</ul>
        </section>
    );
};

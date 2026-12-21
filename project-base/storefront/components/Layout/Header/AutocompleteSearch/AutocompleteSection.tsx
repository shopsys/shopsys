import { useId } from 'react';
import { twJoin } from 'tailwind-merge';

const LIST_TW_CLASS = {
    // the line is above a product, the last products are hidden on a phone
    products: 'vl:[&>li+li]:border-t-0 [&>li+li]:border-border-less flex flex-col [&>li+li]:border-t',
    chips: 'hide-scrollbar vl:-mx-2 vl:flex-col vl:gap-0 vl:overflow-visible vl:px-0 -mx-5 flex gap-2 overflow-x-auto overscroll-x-contain px-5',
};

type AutocompleteSectionProps = {
    title: string;
    tid?: string;
    /**
     * Products are rows everywhere. Chips scroll in one row up to the edges of the popup on a phone; from the desktop
     * up they are rows too.
     */
    variant: keyof typeof LIST_TW_CLASS;
    /**
     * Shown beside the title
     */
    action?: React.ReactNode;
};

export const AutocompleteSection: FC<AutocompleteSectionProps> = ({
    title,
    tid,
    variant,
    action,
    className,
    children,
}) => {
    const headingId = useId();

    return (
        <section aria-labelledby={headingId} className={className} data-tid={tid}>
            <div className={twJoin('vl:mb-1 flex items-baseline justify-between gap-4', variant === 'chips' && 'mb-2')}>
                <h2 id={headingId} className="font-secondary text-text-default text-sm font-semibold">
                    {title}
                </h2>

                {action}
            </div>

            <ul className={LIST_TW_CLASS[variant]}>{children}</ul>
        </section>
    );
};

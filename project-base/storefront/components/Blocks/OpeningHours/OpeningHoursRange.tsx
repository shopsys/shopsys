import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { OpeningHoursRange as OpeningHoursRangeType } from 'utils/openingHours/openingHoursOfDay';
import { twMergeCustom } from 'utils/twMerge';

type OpeningHoursRangeProps = {
    range: OpeningHoursRangeType;
};

/**
 * The only notation of opening hours in the storefront, e.g. "8:00–11:00". The space around the dash is made by the style,
 * so a copied text has none. Screen readers need a text from `formatOpeningHoursRanges` next to it.
 */
export const OpeningHoursRange: FC<OpeningHoursRangeProps> = ({ range, className }) => {
    const { lang } = useTranslation();

    return (
        <span aria-hidden="true" className={twMergeCustom('whitespace-nowrap tabular-nums', className)}>
            <span className="whitespace-nowrap">{formatAccessibleTime(range.openingTime, lang)}</span>
            <span className="mx-[0.15em]">–</span>
            <span className="whitespace-nowrap">{formatAccessibleTime(range.closingTime, lang)}</span>
        </span>
    );
};

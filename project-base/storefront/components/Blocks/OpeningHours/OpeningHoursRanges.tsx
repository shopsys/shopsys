import { Fragment } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { formatOpeningHoursRanges } from 'utils/openingHours/formatOpeningHoursRanges';
import { OpeningHoursRange as OpeningHoursRangeType } from 'utils/openingHours/openingHoursOfDay';
import { OpeningHoursRange } from './OpeningHoursRange';

type OpeningHoursRangesProps = {
    ranges: OpeningHoursRangeType[];
};

/** Opening hours of a day in a single line, e.g. "8:00–11:00, 13:00–16:00" */
export const OpeningHoursRanges: FC<OpeningHoursRangesProps> = ({ ranges }) => {
    const { t, lang } = useTranslation();

    return (
        <>
            <span className="sr-only select-none">{formatOpeningHoursRanges(ranges, lang, t('to'))}</span>

            {ranges.map((range, index) => {
                const isLastRange = index === ranges.length - 1;

                return (
                    <Fragment key={`${range.openingTime}-${range.closingTime}`}>
                        <span aria-hidden="true" className="whitespace-nowrap">
                            <OpeningHoursRange range={range} />
                            {!isLastRange && ','}
                        </span>
                        {!isLastRange && ' '}
                    </Fragment>
                );
            })}
        </>
    );
};

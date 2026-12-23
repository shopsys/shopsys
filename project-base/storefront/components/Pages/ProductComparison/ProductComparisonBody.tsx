import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ParameterExplanation } from 'components/Blocks/Product/ParameterExplanation';
import { Fragment, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ComparisonParameter } from 'utils/productLists/comparison/getComparisonParameters';

type ProductComparisonBodyProps = {
    parameters: ComparisonParameter[];
    productCount: number;
    onlyDifferences: boolean;
};

export const ProductComparisonBody: FC<ProductComparisonBodyProps> = ({
    parameters,
    productCount,
    onlyDifferences,
}) => {
    const { t } = useTranslation();
    const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
    const groups = Array.from(new Set(parameters.map((parameter) => parameter.group)));

    const handleToggleGroup = (groupKey: string) => {
        setCollapsedGroups((previous) =>
            previous.includes(groupKey) ? previous.filter((item) => item !== groupKey) : [...previous, groupKey],
        );
    };

    return (
        <tbody className="block md:table-row-group [&>tr:first-child>th]:border-t">
            {groups.map((group) => {
                const groupKey = group ?? '';
                const rows = parameters.filter(
                    (parameter) => parameter.group === group && (!onlyDifferences || parameter.isDifferent),
                );
                if (!rows.length) {
                    return null;
                }
                const collapsed = collapsedGroups.includes(groupKey);
                return (
                    <Fragment key={groupKey}>
                        <tr className="block md:table-row">
                            <th
                                className="border-border-less bg-table-bg-contrast block border-b p-0 text-left md:table-cell md:border-t"
                                colSpan={productCount + 1}
                            >
                                <button
                                    aria-expanded={!collapsed}
                                    className="flex w-full cursor-pointer items-center justify-between gap-2 p-4 text-left text-sm font-semibold md:sticky md:left-0 md:w-(--comparison-viewport-width)"
                                    type="button"
                                    onClick={() => handleToggleGroup(groupKey)}
                                >
                                    <span>
                                        {group ?? t('Other parameters')}{' '}
                                        <span className="text-text-less font-normal">({rows.length})</span>
                                    </span>
                                    <ArrowIcon
                                        className={twJoin(
                                            'size-5 shrink-0 transition-transform',
                                            !collapsed && 'rotate-180',
                                        )}
                                    />
                                </button>
                            </th>
                        </tr>
                        {!collapsed &&
                            rows.map((parameter) => (
                                <tr
                                    key={parameter.uuid}
                                    className={twJoin(
                                        'group border-border-less grid grid-cols-2 border-b md:table-row',
                                        parameter.isDifferent && productCount > 1
                                            ? 'bg-background-accent/5'
                                            : 'bg-table-bg-default',
                                    )}
                                >
                                    <th
                                        className="text-text-less md:z-above md:bg-table-bg-default md:text-text-default col-span-2 px-4 pt-3 text-left text-xs font-semibold md:sticky md:left-0 md:py-4 md:text-sm"
                                        scope="row"
                                        id={`comparison-parameter-${parameter.uuid}`}
                                    >
                                        <span className="flex items-center gap-1">
                                            <span className="min-w-0 wrap-anywhere">
                                                {parameter.name}
                                                {parameter.unit && (
                                                    <span className="text-text-less ml-1 font-normal">
                                                        ({parameter.unit})
                                                    </span>
                                                )}
                                            </span>
                                            <ParameterExplanation
                                                explanation={parameter.explanation}
                                                name={parameter.name}
                                            />
                                        </span>
                                        {parameter.isDifferent && (
                                            <span className="sr-only"> — {t('Different values')}</span>
                                        )}
                                    </th>

                                    {parameter.values.map((values, index) => (
                                        <td
                                            key={`${parameter.uuid}-${index}`}
                                            headers={`comparison-product-${index} comparison-parameter-${parameter.uuid}`}
                                            className="border-border-less md:group-hover:bg-table-bg-contrast min-w-0 px-4 pt-1 pb-4 text-sm leading-relaxed wrap-break-word transition-colors md:border-l md:py-4"
                                        >
                                            {values ? (
                                                values.join(', ')
                                            ) : (
                                                <>
                                                    <span aria-hidden="true" className="text-text-less">
                                                        —
                                                    </span>
                                                    <span className="sr-only">{t('Not specified')}</span>
                                                </>
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                    </Fragment>
                );
            })}
            {!parameters.some((parameter) => !onlyDifferences || parameter.isDifferent) && (
                <tr className="block md:table-row">
                    <td className="text-text-less block p-8 text-center md:table-cell" colSpan={productCount + 1}>
                        {onlyDifferences && parameters.length > 0
                            ? t(
                                  'The selected products have the same parameters. Turn off the filter to see all values.',
                              )
                            : t('No parameters are available for these products.')}
                    </td>
                </tr>
            )}
        </tbody>
    );
};

import { RangeSlider } from 'components/Basic/RangeSlider/RangeSlider';
import { ShowMoreButton } from 'components/Basic/ShowMoreButton/ShowMoreButton';
import { ParameterExplanation } from 'components/Blocks/Product/ParameterExplanation';
import { Checkbox } from 'components/Forms/Checkbox/Checkbox';
import { CheckboxColor } from 'components/Forms/CheckboxColor/CheckboxColor';
import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { DefaultProductFiltersMapType } from 'store/slices/createSeoCategorySlice';
import { useSessionStore } from 'store/useSessionStore';
import { ParametersType } from 'types/productFilter';
import { createAriaParameter } from 'utils/accessibility/createAriaParameter';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useCurrentFilterQuery } from 'utils/queryParams/useCurrentFilterQuery';
import { useUpdateFilterQuery } from 'utils/queryParams/useUpdateFilterQuery';
import {
    FilterGroupContent,
    FilterGroupContentItem,
    FilterGroupHiddenItems,
    FilterGroupTitle,
    FilterGroupWrapper,
} from './FilterElements';

type FilterGroupParametersProps = {
    title: string;
    parameterIndex: number;
    parameter: ParametersType;
    defaultNumberOfShownParameters: number;
    isActive: boolean;
    isStandalone?: boolean;
    idPrefix?: string;
};

export const FilterGroupParameters: FC<FilterGroupParametersProps> = ({
    title,
    parameter,
    defaultNumberOfShownParameters,
    parameterIndex,
    isActive,
    isStandalone = false,
    idPrefix = '',
}) => {
    const { t } = useTranslation();
    const [isGroupCollapsed, setIsGroupCollapsed] = useState(parameter.isCollapsed);
    const currentFilter = useCurrentFilterQuery();
    const { updateFilterParametersQuery } = useUpdateFilterQuery();
    const defaultSelectedParameters = useSessionStore((s) => s.defaultProductFiltersMap.parameters);

    const selectedParameter = currentFilter?.parameters?.find((p) => p.parameter === parameter.uuid);

    const isCheckboxType = parameter.__typename === 'ParameterCheckboxFilterOption';
    const isSeoSelected = 'selectedValue' in parameter && parameter.selectedValue != null;

    // we need to check everywhere for isCheckboxType, otherwise Typescript doesn't know if .values exists
    // that's because it is sure only about overlaps within types of parameter
    const hiddenOptions = isCheckboxType
        ? parameter.values.slice(defaultNumberOfShownParameters, parameter.values.length)
        : [];

    const isWithHiddenCheckedItem = isCheckboxType
        ? hiddenOptions.some((o) => !!selectedParameter?.values?.includes(o.uuid))
        : false;

    const [isWithAllItemsShown, setIsWithAllItemsShown] = useState(isWithHiddenCheckedItem);

    const shownOptions = isCheckboxType ? parameter.values.slice(0, defaultNumberOfShownParameters) : [];
    const titleWithUnit = title + (parameter.unit?.name ? ` (${parameter.unit.name})` : '');
    const contentId = createAriaParameter(`${idPrefix}filter-group`, titleWithUnit);

    const renderCheckboxOption = (parameterValueOption: (typeof shownOptions)[number], index: number) => {
        const isChecked = getIsSelectedParameterValue(
            defaultSelectedParameters,
            selectedParameter?.values,
            parameter.uuid,
            parameterValueOption.uuid,
        );
        const id = `parameters.${parameterIndex}.values.${index}.checked`;
        const isDisabled = parameterValueOption.count === 0 && !isChecked;

        return (
            <FilterGroupContentItem key={parameterValueOption.uuid} isDisabled={isDisabled}>
                <Checkbox
                    count={parameterValueOption.count}
                    disabled={isDisabled}
                    id={`${idPrefix}${id}`}
                    isCountAbsolute={parameterValueOption.isAbsolute}
                    label={parameterValueOption.text}
                    name={id}
                    value={isChecked}
                    onChange={() => updateFilterParametersQuery(parameter.uuid, parameterValueOption.uuid)}
                />
            </FilterGroupContentItem>
        );
    };

    return (
        <FilterGroupWrapper isStandalone={isStandalone}>
            {!isStandalone && (
                <FilterGroupTitle
                    ariaLabel={t('Filter by parameter {{ parameterName }}', {
                        ns: 'accessibility',
                        parameterName: title,
                    })}
                    afterTitle={<ParameterExplanation explanation={parameter.explanation} name={title} />}
                    contentId={contentId}
                    isActive={isActive}
                    isOpen={!isGroupCollapsed}
                    title={titleWithUnit}
                    onClick={() => setIsGroupCollapsed(!isGroupCollapsed)}
                />
            )}

            <AnimatePresence initial={false}>
                {(isStandalone || !isGroupCollapsed) && (
                    <FilterGroupContent id={contentId} isStandalone={isStandalone}>
                        {isCheckboxType && (
                            <>
                                {shownOptions.map(renderCheckboxOption)}

                                <AnimatePresence initial={false}>
                                    {isWithAllItemsShown && (
                                        <FilterGroupHiddenItems keyName={`${parameter.uuid}-hidden-options`}>
                                            {hiddenOptions.map((option, index) =>
                                                renderCheckboxOption(option, index + defaultNumberOfShownParameters),
                                            )}
                                        </FilterGroupHiddenItems>
                                    )}
                                </AnimatePresence>

                                {!!hiddenOptions.length && (
                                    <ShowMoreButton
                                        controlsId={contentId}
                                        isExpanded={isWithAllItemsShown}
                                        onClick={() => setIsWithAllItemsShown((prev) => !prev)}
                                    >
                                        {isWithAllItemsShown ? t('Show less') : t('Show more')}
                                    </ShowMoreButton>
                                )}
                            </>
                        )}

                        {parameter.__typename === 'ParameterColorFilterOption' && (
                            <div className="flex flex-wrap gap-2.5">
                                {parameter.values.map((parameterValue, index) => {
                                    const isChecked = getIsSelectedParameterValue(
                                        defaultSelectedParameters,
                                        selectedParameter?.values,
                                        parameter.uuid,
                                        parameterValue.uuid,
                                    );
                                    const id = `parameters.${parameterIndex}.values.${index}.checked`;

                                    return (
                                        <CheckboxColor
                                            key={parameterValue.uuid}
                                            bgColor={parameterValue.rgbHex ?? undefined}
                                            count={parameterValue.count}
                                            disabled={parameterValue.count === 0 && !isChecked}
                                            id={`${idPrefix}${id}`}
                                            imageUrl={parameterValue.colorIcon?.url}
                                            isCountAbsolute={parameterValue.isAbsolute}
                                            label={parameterValue.text}
                                            name={id}
                                            value={isChecked}
                                            onChange={() =>
                                                updateFilterParametersQuery(parameter.uuid, parameterValue.uuid)
                                            }
                                        />
                                    );
                                })}
                            </div>
                        )}
                        {parameter.__typename === 'ParameterSliderFilterOption' &&
                        parameter.minimalValue === parameter.maximalValue ? (
                            <Checkbox
                                count={parameter.singleValueCount ?? undefined}
                                disabled={isSeoSelected || (!parameter.isSelectable && !isActive)}
                                id={`${idPrefix}parameters.${parameterIndex}.singleValue.checked`}
                                label={String(parameter.minimalValue)}
                                name={`parameters.${parameterIndex}.singleValue.checked`}
                                value={isActive}
                                onChange={() =>
                                    updateFilterParametersQuery(
                                        parameter.uuid,
                                        undefined,
                                        isActive ? undefined : parameter.minimalValue,
                                        isActive ? undefined : parameter.maximalValue,
                                    )
                                }
                            />
                        ) : parameter.__typename === 'ParameterSliderFilterOption' ? (
                            <RangeSlider
                                idPrefix={idPrefix}
                                isDisabled={isSeoSelected || (!parameter.isSelectable && !isActive)}
                                max={parameter.maximalValue}
                                maxValue={selectedParameter?.maximalValue ?? parameter.maximalValue}
                                min={parameter.minimalValue}
                                minValue={selectedParameter?.minimalValue ?? parameter.minimalValue}
                                title={titleWithUnit}
                                setMaxValueCallback={(value) =>
                                    updateFilterParametersQuery(
                                        parameter.uuid,
                                        undefined,
                                        selectedParameter?.minimalValue,
                                        parameter.maximalValue === value ? undefined : value,
                                    )
                                }
                                setMinValueCallback={(value) =>
                                    updateFilterParametersQuery(
                                        parameter.uuid,
                                        undefined,
                                        parameter.minimalValue === value ? undefined : value,
                                        selectedParameter?.maximalValue,
                                    )
                                }
                            />
                        ) : null}
                    </FilterGroupContent>
                )}
            </AnimatePresence>
        </FilterGroupWrapper>
    );
};

const getIsSelectedParameterValue = (
    defaultSelectedParameters: DefaultProductFiltersMapType['parameters'],
    parameterValues: string[] | undefined,
    parameterUuid: string,
    parameterValueUuid: string,
) => {
    const isSelectedByDefault = !!defaultSelectedParameters.get(parameterUuid)?.has(parameterValueUuid);
    const isSelectedByUser = !!parameterValues?.includes(parameterValueUuid) || isSelectedByDefault;
    return isSelectedByDefault || isSelectedByUser;
};

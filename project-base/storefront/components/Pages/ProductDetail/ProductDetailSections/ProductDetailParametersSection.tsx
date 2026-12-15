import { ColorPreview } from 'components/Basic/ColorPreview/ColorPreview';
import { Cell, Row, Table } from 'components/Basic/Table/Table';
import { ParameterExplanation } from 'components/Blocks/Product/ParameterExplanation';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { TypeParameterTypeEnum } from 'graphql/types';
import { Fragment, RefObject } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ProductDetailSectionHeading } from './ProductDetailSectionHeading';
import { PRODUCT_DETAIL_SECTION_WIDTH_CLASS_NAME, PRODUCT_DETAIL_SECTIONS_IDS } from './productDetailSectionsConstants';

type ProductDetailParametersSectionProps = {
    parameters: TypeProductDetailFragment['parameters'];
    sectionRef: RefObject<HTMLDivElement | null>;
};

const renderParameterValues = (parameter: TypeProductDetailFragment['parameters'][number]) =>
    parameter.values.map((value, index) => (
        <div key={value.uuid} className="inline-flex items-center">
            <span className="inline-flex items-center gap-2">
                {parameter.type === TypeParameterTypeEnum.Color && (
                    <ColorPreview imageAlt={value.text} imageUrl={value.colorIcon?.url} rgbHex={value.rgbHex} />
                )}
                <span>
                    {value.text}
                    {parameter.unit?.name && ` ${parameter.unit.name}`}
                </span>
            </span>
            {index < parameter.values.length - 1 && (
                <>
                    <span className="sr-only">, </span>
                    <span aria-hidden="true">,</span>
                </>
            )}
        </div>
    ));

type ParameterTableProps = {
    parameters: TypeProductDetailFragment['parameters'];
};

const ParameterTable = ({ parameters }: ParameterTableProps) => (
    <Table
        className="overflow-hidden rounded-card border border-border-less bg-background-more"
        tableClassName="md:table-fixed"
    >
        {parameters.map((parameter) => (
            <Row
                key={parameter.uuid}
                className="block border-border-less border-b bg-transparent last:border-b-0 odd:bg-transparent md:table-row"
            >
                <Cell
                    isHead
                    className="block p-4 text-left align-top md:table-cell md:w-[42%] md:border-border-less md:border-r md:px-6"
                    scope="row"
                >
                    <span className="flex items-center gap-1 font-normal text-sm">
                        {parameter.name}
                        <span className="flex h-lh items-center">
                            <ParameterExplanation explanation={parameter.explanation} name={parameter.name} />
                        </span>
                    </span>
                </Cell>

                <Cell className="block bg-background-default p-4 align-top text-sm md:table-cell md:px-6">
                    <div className="inline-flex flex-wrap gap-1">{renderParameterValues(parameter)}</div>
                </Cell>
            </Row>
        ))}
    </Table>
);

export const ProductDetailParametersSection = ({ parameters, sectionRef }: ProductDetailParametersSectionProps) => {
    const { t } = useTranslation();

    const individualParameters = parameters.filter((parameter) => parameter.group === null);

    const groupedParameters = parameters
        .filter((parameter) => parameter.group !== null)
        .reduce(
            (groupedParametersAccumulator, parameter) => {
                const group = parameter.group as string;
                groupedParametersAccumulator[group] = groupedParametersAccumulator[group] || [];
                groupedParametersAccumulator[group].push(parameter);
                return groupedParametersAccumulator;
            },
            {} as Record<string, TypeProductDetailFragment['parameters']>,
        );

    const groupParameters = Object.entries(groupedParameters).map(([groupName, groupParams]) => ({
        groupName,
        groupParameters: groupParams,
    }));

    return (
        <div
            className="scroll-mt-fixed-header-with-navigation"
            data-tid={`${TIDs.product_detail_section_}${PRODUCT_DETAIL_SECTIONS_IDS.parameters}`}
            id={PRODUCT_DETAIL_SECTIONS_IDS.parameters}
            ref={sectionRef}
            tabIndex={-1}
        >
            <Webline className={PRODUCT_DETAIL_SECTION_WIDTH_CLASS_NAME} width="vl">
                <ProductDetailSectionHeading>{t('Parameters')}</ProductDetailSectionHeading>

                {groupParameters.map(({ groupName, groupParameters }) => (
                    <Fragment key={groupName}>
                        <h3 className="h4 pt-6 pb-4 first-of-type:pt-2">{groupName}</h3>

                        <ParameterTable parameters={groupParameters} />
                    </Fragment>
                ))}

                {individualParameters.length > 0 && (
                    <Fragment key="other-parameters">
                        {!!groupParameters.length && <h3 className="h4 pt-6 pb-4">{t('Other parameters')}</h3>}

                        <ParameterTable parameters={individualParameters} />
                    </Fragment>
                )}
            </Webline>
        </div>
    );
};

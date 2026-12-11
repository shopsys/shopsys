import { ProductReviewsSorting } from 'components/Blocks/ProductReviews/ProductReviewsSorting';
import { type SortOptionsLabels } from 'components/Blocks/SortingBar/SortingBar';
import { SortingBarTabs } from 'components/Blocks/SortingBar/SortingBarTabs';
import { TypeProductOrderingModeEnum, TypeProductReviewOrderingModeEnum } from 'graphql/types';
import { useState } from 'react';
import { StyleguideCode, StyleguidePreview, StyleguideRules, StyleguideSubSection } from './StyleguideElements';

// more options than fit the row, so the last ones are under "More"
const SORT_OPTIONS = [
    TypeProductOrderingModeEnum.Priority,
    TypeProductOrderingModeEnum.PriceAsc,
    TypeProductOrderingModeEnum.PriceDesc,
    TypeProductOrderingModeEnum.NameAsc,
    TypeProductOrderingModeEnum.NameDesc,
    TypeProductOrderingModeEnum.Relevance,
];

const SORT_OPTIONS_LABELS: SortOptionsLabels = {
    [TypeProductOrderingModeEnum.Priority]: 'Priority',
    [TypeProductOrderingModeEnum.PriceAsc]: 'Price ascending',
    [TypeProductOrderingModeEnum.PriceDesc]: 'Price descending',
    [TypeProductOrderingModeEnum.NameAsc]: 'Name ascending',
    [TypeProductOrderingModeEnum.NameDesc]: 'Name descending',
    [TypeProductOrderingModeEnum.Relevance]: 'Relevance',
    [TypeProductOrderingModeEnum.Position]: 'Position',
};

export const StyleguideTabs: FC = () => {
    const [selectedSortOption, setSelectedSortOption] = useState(TypeProductOrderingModeEnum.Priority);
    const [reviewOrderingMode, setReviewOrderingMode] = useState(TypeProductReviewOrderingModeEnum.Newest);

    return (
        <>
            <StyleguideSubSection
                description="SortingBarTabs sorts the product list. The selected option always stays visible; the options that do not fit are under More."
                title="Product list sorting"
            >
                <StyleguidePreview>
                    <SortingBarTabs
                        selectedSortOption={selectedSortOption}
                        sortOptions={SORT_OPTIONS}
                        sortOptionsLabels={SORT_OPTIONS_LABELS}
                        onChangeSort={setSelectedSortOption}
                    />
                    <p className="vl:hidden text-sm text-text-less">
                        The tabs are shown from the vl breakpoint, below it the product list has a sort button.
                    </p>
                </StyleguidePreview>
            </StyleguideSubSection>

            <StyleguideSubSection
                description="ProductReviewsSorting builds its own row of buttons from the same tabs; below lg it turns into a sort button with a dropdown."
                title="A row of your own"
            >
                <StyleguidePreview>
                    <ProductReviewsSorting
                        activeOrderingMode={reviewOrderingMode}
                        onChangeOrderingMode={setReviewOrderingMode}
                    />
                </StyleguidePreview>
            </StyleguideSubSection>

            <StyleguideRules
                rules={[
                    'Tabs switch the order or the visible part of the content on the same page. A link to another page is a navigation link, not a tab.',
                    'The current tab has the darker text and a 3px line under it. Hover darkens the text and shows a grey line where the current line would move. Both states keep one weight, so the row never changes its width.',
                    'Tabs that sort a list (products, reviews) have small text like the product count next to them; tabs that lead through the whole page (the product detail sections, the slides of the homepage banner) have the larger text.',
                    <>
                        A row of your own uses <StyleguideCode>getSortingTabClassName()</StyleguideCode> for the tabs
                        and renders <StyleguideCode>TabIndicator</StyleguideCode> inside the row, which needs{' '}
                        <StyleguideCode>relative</StyleguideCode>. Pass it the key of the current tab, so the line
                        slides to a newly current one.
                    </>,
                    <>
                        Mark the current tab with <StyleguideCode>aria-pressed=&quot;true&quot;</StyleguideCode> when it
                        switches the order or the view, or with <StyleguideCode>aria-current</StyleguideCode> when it
                        leads to a section (the product detail section navigation);{' '}
                        <StyleguideCode>TabIndicator</StyleguideCode> finds the current tab by these attributes.
                    </>,
                    'Where the tabs do not fit (below vl for the product list, below lg for the reviews), the same options are in a sort button with a dropdown.',
                ]}
            />
        </>
    );
};

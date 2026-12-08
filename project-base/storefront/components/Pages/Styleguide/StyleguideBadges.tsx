import { CountBadge } from 'components/Basic/CountBadge/CountBadge';
import { Flag } from 'components/Basic/Flag/Flag';
import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { CheckmarkRoundIcon } from 'components/Basic/Icon/CheckmarkRoundIcon';
import { ClockIcon } from 'components/Basic/Icon/ClockIcon';
import { CloseRoundIcon } from 'components/Basic/Icon/CloseRoundIcon';
import { CompareIcon } from 'components/Basic/Icon/CompareIcon';
import { FilterIcon } from 'components/Basic/Icon/FilterIcon';
import { HeartIcon } from 'components/Basic/Icon/HeartIcon';
import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { StatusBadge, StatusBadgeVariant } from 'components/Basic/StatusBadge/StatusBadge';
import { Tag } from 'components/Basic/Tag/Tag';
import { ProductFlags } from 'components/Blocks/Product/ProductFlags';
import { TypeSimpleFlagFragment } from 'graphql/requests/flags/fragments/SimpleFlagFragment.generated';
import { ElementType, useState } from 'react';
import {
    StyleguideCode,
    StyleguideMatrix,
    StyleguideMatrixLabel,
    StyleguidePreview,
    StyleguideRules,
    StyleguideSpecimen,
} from './StyleguideElements';

type StatusBadgeSpecimen = { variant: StatusBadgeVariant; icon?: ElementType; text: string; hint: string };

const STATUS_BADGES: StatusBadgeSpecimen[] = [
    { variant: 'success', icon: CheckmarkRoundIcon, text: 'Published', hint: 'done, approved, paid' },
    { variant: 'warning', icon: ClockIcon, text: 'Under review', hint: 'waits for someone' },
    { variant: 'error', icon: CloseRoundIcon, text: 'Not published', hint: 'rejected, failed' },
    { variant: 'info', icon: InfoIcon, text: 'You', hint: 'a neutral highlight' },
    { variant: 'neutral', text: 'Administrator', hint: 'a plain label' },
];

const getStatusBadgeRow = ({ variant, icon, text, hint }: StatusBadgeSpecimen) => ({
    label: <StyleguideMatrixLabel hint={hint} name={variant} />,
    cells: [
        icon ? (
            <StatusBadge key="with-icon" icon={icon} variant={variant}>
                {text}
            </StatusBadge>
        ) : (
            <span key="with-icon" className="text-text-less text-xs">
                -
            </span>
        ),
        <StatusBadge key="without-icon" variant={variant}>
            {text}
        </StatusBadge>,
    ],
});

export const StyleguideStatusBadges: FC = () => (
    <>
        <StyleguideMatrix
            columns={['Variant', 'With an icon', 'Without an icon']}
            rows={STATUS_BADGES.map(getStatusBadgeRow)}
        />

        <StyleguideRules
            rules={[
                'A status badge says the state of a record in a list or a detail: an order, a payment, a review, a complaint or a user.',
                'It is not a button and not a filter; a status that can be clicked to filter a list is a tab or a tag.',
                'Pair the variant with its icon, the same in every list: a check for success, a clock for waiting, a cross for a rejection.',
            ]}
        />
    </>
);

const PRODUCT_FLAGS: TypeSimpleFlagFragment[] = [
    { __typename: 'Flag', uuid: 'styleguide-flag-action', name: 'Action', rgbColor: '#e3000f' },
    { __typename: 'Flag', uuid: 'styleguide-flag-new', name: 'New', rgbColor: '#00a650' },
    { __typename: 'Flag', uuid: 'styleguide-flag-promotion', name: 'Promotion 3 + 1 free', rgbColor: '#eadcff' },
    { __typename: 'Flag', uuid: 'styleguide-flag-sale', name: 'Sale', rgbColor: '#ffd200' },
    { __typename: 'Flag', uuid: 'styleguide-flag-tip', name: 'Our tip', rgbColor: '#25283d' },
    { __typename: 'Flag', uuid: 'styleguide-flag-eco', name: 'Eco', rgbColor: '#7fc97f' },
];

export const StyleguideFlags: FC = () => (
    <>
        <StyleguidePreview className="flex flex-wrap items-start gap-8">
            <StyleguideSpecimen label="rgbBgColor" hint="a product flag in its color">
                <div className="flex flex-wrap gap-2">
                    {PRODUCT_FLAGS.slice(0, 3).map(({ uuid, name, rgbColor }) => (
                        <Flag key={uuid} rgbBgColor={rgbColor}>
                            {name}
                        </Flag>
                    ))}
                </div>
            </StyleguideSpecimen>
            <StyleguideSpecimen label='type="discount"'>
                <Flag type="discount">-20% discount</Flag>
            </StyleguideSpecimen>
            <StyleguideSpecimen label='type="highlight"' hint="the highlight of a product card">
                <Flag type="highlight">Best seller</Flag>
            </StyleguideSpecimen>
            <StyleguideSpecimen label='type="blog"' hint="a blog article category">
                <Flag type="blog">Tips and tricks</Flag>
            </StyleguideSpecimen>
            <StyleguideSpecimen
                className="relative min-h-36 w-60"
                label="ProductFlags"
                hint="six flags and a discount, at most five shown"
            >
                <ProductFlags
                    flags={PRODUCT_FLAGS}
                    percentageDiscount={20}
                    variant="gridHeader"
                    visibleItemsConfig={{ flags: true, discount: true }}
                />
            </StyleguideSpecimen>
        </StyleguidePreview>

        <StyleguideRules
            rules={[
                'Flags mark products (from the administration) and blog article categories. A product flag has the color set in the administration, and its text switches between dark and light by the contrast.',
                <>
                    <StyleguideCode>ProductFlags</StyleguideCode> puts the flags of the active filter first, then the
                    discount and then the rest, and shows at most five in product lists (all on the product detail).
                </>,
                'A flag is not a button; only a blog flag with href leads to its category.',
            ]}
        />
    </>
);

const STATUS_TABS = [
    { label: 'All', count: 31 },
    { label: 'Pending', count: 0 },
    { label: 'Done', count: 31 },
];

const StyleguideCountBadgeTabs: FC = () => {
    const [activeTabLabel, setActiveTabLabel] = useState(STATUS_TABS[0].label);

    const renderStatusTab = ({ label, count }: (typeof STATUS_TABS)[number]) => {
        const isActive = label === activeTabLabel;

        return (
            <Tag key={label} ariaPressed={isActive} isActive={isActive} onClick={() => setActiveTabLabel(label)}>
                <span>{label}</span>
                <CountBadge count={count} isActive={isActive} variant="tag" />
            </Tag>
        );
    };

    return <div className="flex flex-wrap gap-2">{STATUS_TABS.map(renderStatusTab)}</div>;
};

export const StyleguideCountBadges: FC = () => (
    <>
        <StyleguidePreview className="flex flex-wrap items-end gap-10">
            <StyleguideSpecimen hint="cart, active filters" label='variant="default"'>
                <span className="flex gap-4">
                    <span className="relative inline-flex p-2">
                        <CartIcon aria-hidden="true" className="size-6" />
                        <CountBadge className="absolute top-0 -right-1" count={12} />
                    </span>
                    <span className="relative inline-flex p-2">
                        <FilterIcon aria-hidden="true" className="size-6" />
                        <CountBadge className="absolute top-0 -right-1" count={3} />
                    </span>
                </span>
            </StyleguideSpecimen>

            <StyleguideSpecimen hint="wishlist, comparison" label='variant="saved"'>
                <span className="flex gap-4">
                    <span className="relative inline-flex p-2">
                        <HeartIcon aria-hidden="true" className="size-6" />
                        <CountBadge className="absolute top-0 -right-1" count={3} variant="saved" />
                    </span>
                    <span className="relative inline-flex p-2">
                        <CompareIcon aria-hidden="true" className="size-6" />
                        <CountBadge className="absolute top-0 -right-1" count={2} variant="saved" />
                    </span>
                </span>
            </StyleguideSpecimen>

            <StyleguideSpecimen hint="the quantity of a product, the stores of a map cluster" label='variant="accent"'>
                <span className="relative inline-flex size-16 rounded-control bg-background-more">
                    <CountBadge className="absolute -top-2 -right-2" count={2} variant="accent" />
                </span>
            </StyleguideSpecimen>

            <StyleguideSpecimen hint="isActive on the current tag, zero is shown" label='variant="tag"'>
                <StyleguideCountBadgeTabs />
            </StyleguideSpecimen>

            <StyleguideSpecimen hint="renders nothing on an icon" label="count={0}">
                <span className="relative inline-flex p-2">
                    <HeartIcon aria-hidden="true" className="size-6" />
                    <CountBadge className="absolute top-0 -right-1" count={0} />
                </span>
            </StyleguideSpecimen>
        </StyleguidePreview>

        <StyleguideRules
            rules={[
                'A count badge shows a number on an icon, an image or a tag. It is a 20px circle that widens with the number, and the placement sets only its position with the class name.',
                'Pick the variant by what the number means: default for the things of the customer, saved for the products saved to a list in the same red as a saved product, accent for a number that describes the item under it, tag for the records under a tag.',
                'It renders nothing for zero, except in a tag, where zero is a real count of the records.',
                <>
                    The colors are the <StyleguideCode>--color-count-badge-*</StyleguideCode> tokens in{' '}
                    <StyleguideCode>styles/theme.css</StyleguideCode>.
                </>,
            ]}
        />
    </>
);

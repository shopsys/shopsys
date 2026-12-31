import { AccessibleLink } from 'components/Basic/AccessibleLink/AccessibleLink';
import { ArrowSecondaryIcon } from 'components/Basic/Icon/ArrowSecondaryIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmSliderProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent';
import { createRef, RefObject, useEffect, useRef, useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { isTextSelected } from 'utils/ui/isTextSelected';
import { isWholeElementVisible } from 'utils/ui/isWholeElementVisible';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { wait } from 'utils/wait';
import { CompactProductItemProps } from './ProductsList/CompactProductListItem';
import { ProductItemProps } from './ProductsList/ProductListItem';
import { CompactProductsListContent, ProductsListContent } from './ProductsList/ProductsListContent';
import { VISIBLE_SLIDER_ITEMS } from './productsSliderConstants';
import { getProductsSliderTwClass } from './productsSliderUtils';

export type ProductsSliderVariant = 'default' | 'article' | 'lastVisited' | 'autocomplete' | 'basketPopup';

type CurrentVisibleSliderItemsParams = {
    visibleSliderItems: number;
    variant: ProductsSliderVariant;
    isMobile: boolean;
    isLargeDesktop: boolean;
    isVeryLargeDesktop: boolean;
};

export const getCurrentVisibleSliderItems = ({
    visibleSliderItems,
    variant,
    isMobile,
    isLargeDesktop,
    isVeryLargeDesktop,
}: CurrentVisibleSliderItemsParams) => {
    const minimumVisibleItemsOnSmallDesktop = 3;

    if (isMobile || visibleSliderItems <= minimumVisibleItemsOnSmallDesktop || variant === 'basketPopup') {
        return visibleSliderItems;
    }

    const isResponsiveToVeryLargeDesktop = variant === 'default' || variant === 'lastVisited';
    const hiddenItemsCount = isResponsiveToVeryLargeDesktop
        ? isVeryLargeDesktop
            ? 0
            : isLargeDesktop
              ? 1
              : 2
        : isLargeDesktop
          ? 0
          : 1;

    return Math.max(visibleSliderItems - hiddenItemsCount, minimumVisibleItemsOnSmallDesktop);
};

export type ProductsSliderProps = {
    gtmProductListName: GtmProductListNameType;
    gtmMessageOrigin?: GtmMessageOriginType;
    isWithArrows?: boolean;
    wrapperClassName?: string;
    visibleSliderItems?: number;
    variant?: ProductsSliderVariant;
    isLuigisEnabled?: boolean;
    ariaAnchorName: string;
    highlightFirstItemBadgeText?: string;
} & (
    | {
          cardVariant?: 'full';
          products: TypeListedProductFragment[];
          productItemProps?: Partial<ProductItemProps>;
      }
    | {
          cardVariant: 'compact';
          products: TypeCompactProductFragment[];
          productItemProps?: Partial<CompactProductItemProps>;
      }
);

export const ProductsSlider: FC<ProductsSliderProps> = (props) => {
    const {
        products,
        gtmProductListName,
        gtmMessageOrigin = GtmMessageOriginType.other,
        tid,
        wrapperClassName,
        isWithArrows = true,
        productItemProps,
        visibleSliderItems = VISIBLE_SLIDER_ITEMS,
        variant = 'default',
        isLuigisEnabled,
        ariaAnchorName,
        highlightFirstItemBadgeText,
    } = props;
    const { t } = useTranslation();
    const sliderRef = useRef<HTMLDivElement>(null);
    const [productElementRefs, setProductElementRefs] = useState<Array<RefObject<HTMLLIElement | null>>>();
    const [activeIndex, setActiveIndex] = useState(0);
    const isMobile = !useMediaMin('vl');
    const isLargeDesktop = useMediaMin('xl') ?? false;
    const isVeryLargeDesktop = useMediaMin('xxl') ?? false;
    const currentVisibleItems = getCurrentVisibleSliderItems({
        visibleSliderItems,
        variant,
        isMobile,
        isLargeDesktop,
        isVeryLargeDesktop,
    });
    const isWithControls = products.length > currentVisibleItems && isWithArrows;
    const areControlsVisible = isWithControls && !isMobile;

    // Without the buttons, focusing a product is the only way to scroll the slider by keyboard.
    const keyboardFocusableProductIndices = areControlsVisible
        ? Array.from(
              { length: Math.min(currentVisibleItems, products.length - activeIndex) },
              (_, i) => activeIndex + i,
          )
        : undefined;

    const previousActiveIndex = useRef(activeIndex);

    useEffect(() => {
        setProductElementRefs(
            Array(products.length)
                .fill(null)
                .map(() => createRef()),
        );
    }, [products.length]);

    useEffect(() => {
        const hasActiveIndexChanged = previousActiveIndex.current !== activeIndex;
        previousActiveIndex.current = activeIndex;

        if (!hasActiveIndexChanged) {
            return;
        }

        const handleScroll = async (selectedActiveIndex: number) => {
            const selectedElement = productElementRefs?.[selectedActiveIndex]?.current;

            if (selectedElement && !isWholeElementVisible(selectedElement)) {
                sliderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                await wait(350);
            }

            selectedElement?.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'start',
            });
        };

        if (!isMobile) {
            handleScroll(activeIndex);
        }
    }, [activeIndex, isMobile, productElementRefs]);

    const handlePrevious = () => {
        if (productElementRefs === undefined) {
            return;
        }

        const prevIndex = activeIndex - 1;
        const isFirstSlide = activeIndex === 0;

        if (isMobile && isFirstSlide) {
            return;
        }

        const newActiveIndex = isFirstSlide ? productElementRefs.length - currentVisibleItems : prevIndex;

        if (!isTextSelected()) {
            setActiveIndex(newActiveIndex);
        }
    };

    const handleNext = () => {
        if (productElementRefs === undefined) {
            return;
        }

        const nextIndex = activeIndex + 1;
        const isEndSlide = nextIndex > productElementRefs.length - currentVisibleItems;

        if (isMobile && isEndSlide) {
            return;
        }

        const newActiveIndex = isEndSlide ? 0 : nextIndex;

        if (!isTextSelected()) {
            setActiveIndex(newActiveIndex);
        }
    };

    const handlers = useSwipeable({
        onSwipedLeft: handleNext,
        onSwipedRight: handlePrevious,
        trackMouse: true,
    });

    useGtmSliderProductListViewEvent(products, gtmProductListName, isLuigisEnabled);

    const listProps = {
        gtmMessageOrigin,
        gtmProductListName,
        highlightFirstItemBadgeText,
        keyboardFocusableProductIndices,
        productRefs: productElementRefs,
        swipeHandlers: handlers,
        className: twMergeCustom([
            'hide-scrollbar -my-2 grid snap-x snap-mandatory grid-flow-col overflow-x-auto overscroll-x-contain py-2',
            getProductsSliderTwClass(variant),
            wrapperClassName,
        ]),
    };
    const productClassName = twMergeCustom(
        'mx-1 snap-center first:ml-0 last:mr-0 md:mx-2 md:snap-start',
        productItemProps?.className,
    );

    return (
        <>
            <div
                className={twMergeCustom('relative', variant === 'article' && isWithControls && 'vl:pt-10')}
                data-tid={tid}
            >
                <AccessibleLink
                    className="w-auto"
                    href={`#${ariaAnchorName}`}
                    title={t('Skip product slider', { ns: 'accessibility' })}
                />

                {isWithControls && (
                    <div
                        className={twMergeCustom(
                            'vl:flex absolute -top-10 right-0 hidden items-center justify-center gap-2',
                            variant === 'article' && 'top-0',
                        )}
                    >
                        <SliderButton
                            ariaLabel={t('Show previous products in slider', { ns: 'accessibility' })}
                            title={t('Previous products')}
                            type="prev"
                            onClick={handlePrevious}
                        />
                        <SliderButton
                            ariaLabel={t('Show next products in slider', { ns: 'accessibility' })}
                            title={t('Next products')}
                            type="next"
                            onClick={handleNext}
                        />
                    </div>
                )}

                <div className="focus-visible:outline-hidden" ref={sliderRef} tabIndex={-1}>
                    {props.cardVariant === 'compact' ? (
                        <CompactProductsListContent
                            {...listProps}
                            products={props.products}
                            productItemProps={{
                                className: productClassName,
                                ...props.productItemProps,
                            }}
                        />
                    ) : (
                        <ProductsListContent
                            {...listProps}
                            products={props.products}
                            productItemProps={{
                                className: productClassName,
                                ...props.productItemProps,
                            }}
                        />
                    )}
                </div>
            </div>

            <span
                className="scroll-mt-fixed-header sr-only focus-visible:outline-hidden"
                id={ariaAnchorName}
                tabIndex={-1}
            >
                {t('End of product slider', { ns: 'accessibility' })}
            </span>
        </>
    );
};

type SliderButtonProps = {
    type?: 'prev' | 'next';
    onClick: () => void;
    isDisabled?: boolean;
    title: string;
    ariaLabel: string;
};

const SliderButton: FC<SliderButtonProps> = ({ type, isDisabled, onClick, title, ariaLabel }) => (
    <IconButton
        Icon={ArrowSecondaryIcon}
        ariaLabel={ariaLabel}
        disabled={isDisabled}
        iconClassName={type === 'prev' ? 'rotate-90' : '-rotate-90'}
        shape="rounded"
        size="small"
        title={title}
        variant="ghost"
        onClick={onClick}
    />
);

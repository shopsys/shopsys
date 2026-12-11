import { Drawer } from 'components/Basic/Drawer/Drawer';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { Loader } from 'components/Basic/Loader/Loader';
import { Overlay } from 'components/Basic/Overlay/Overlay';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { useEffect, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible } from 'utils/mappers/price';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { useDebounce } from 'utils/useDebounce';
import { CartCount } from './CartCount';
import { CartInHeaderList } from './CartInHeaderList';
import { CartInHeaderPopover } from './CartInHeaderPopover';

const emptyCartTwClassName = [
    'bg-none text-header-foreground border-header-foreground',
    'group-hover:bg-button-primary-bg-hovered group-hover:text-button-primary-text-hovered group-hover:border-button-primary-border-hovered',
    'group-active:bg-button-primary-bg-active group-active:text-button-primary-text-active group-active:border-button-primary-border-active',
];

const nonEmptyCartTwClassName = [
    'bg-button-primary-bg-default text-button-primary-text-default border-button-primary-border-default',
    'group-hover:bg-button-primary-bg-hovered group-hover:text-button-primary-text-hovered group-hover:border-button-primary-border-hovered',
    'group-active:bg-button-primary-bg-active group-active:text-button-primary-text-active group-active:border-button-primary-border-active',
];

export type CartInHeaderProps = {
    className?: string;
    isCompact?: boolean;
};

export const CartInHeader: FC<CartInHeaderProps> = ({ className, isCompact }) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const { cart, isCartFetchingOrUnavailable } = useCurrentCart();
    const { url } = useDomainConfig();
    const [cartUrl] = getInternationalizedStaticUrls(['/cart'], url);

    const [isActive, setIsActive] = useState(false);
    const isActiveDelayed = useDebounce(isActive, isActive ? 200 : 0);
    const isDesktop = useMediaMin('vl');

    const isCartEmpty = !cart?.items.length;

    const isPriceVisibleOrEmtpyCart = isPriceVisible(cart?.totalItemsPrice.priceWithVat) || isCartEmpty;
    const cartAccessibleLabel = cart?.items.length
        ? t('Cart, {{ count }} items, {{ price }}. Show cart popup', {
              ns: 'accessibility',
              count: cart.items.length,
              price: isPriceVisible(cart.totalItemsPrice.priceWithVat)
                  ? formatPrice(cart.totalItemsPrice.priceWithVat, { explicitZero: true })
                  : t('price hidden'),
          })
        : t('Empty cart. Go to cart page', { ns: 'accessibility' });

    useEffect(() => {
        // an empty cart has no popover, so the popover stays closed until the customer opens it again
        if (isCartEmpty) {
            setIsActive(false);
        }
    }, [isCartEmpty]);

    const handleOnKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter') {
            setIsActive(true);
        }

        if (e.key === 'Escape') {
            setIsActive(false);
        }
    };

    const cartLoader = isCartFetchingOrUnavailable && (
        <div className="absolute inset-0 z-overlay flex items-center justify-center rounded-control bg-background-more py-2 opacity-50">
            <Loader className="aspect-square h-full w-auto" />
        </div>
    );

    const cartLink = (
        <ExtendedNextLink
            aria-label={isCartEmpty ? cartAccessibleLabel : undefined}
            href={cartUrl}
            skeletonType="cart"
            tabIndex={isCartEmpty ? undefined : -1}
            tid={TIDs.header_cart_link}
            className={twJoin(
                'vl:flex hidden cursor-pointer items-center justify-center gap-x-3 rounded-control border px-3 no-underline transition-all hover:no-underline group-hover:shadow-lg',
                'group-focus-visible:bg-focus-background group-focus-visible:text-text-default',
                isCompact ? 'h-10' : 'h-11',
                isCartEmpty ? emptyCartTwClassName : nonEmptyCartTwClassName,
                !isPriceVisible(cart?.totalItemsPrice.priceWithVat) && cart?.items.length ? 'min-w-14' : 'min-w-37',
            )}
        >
            <span className="relative flex">
                <CartIcon className="size-6" />
                <CartCount count={cart?.items.length ?? 0} />
            </span>

            {isPriceVisibleOrEmtpyCart && (
                <span className={twJoin('vl:block hidden font-secondary font-semibold text-sm')}>
                    {cart?.items.length
                        ? formatPrice(cart.totalItemsPrice.priceWithVat, {
                              explicitZero: true,
                          })
                        : t('Empty')}
                </span>
            )}
        </ExtendedNextLink>
    );

    // an empty cart has nothing to preview, so it is only a link to the cart page, without the popover
    if (isCartEmpty) {
        return (
            <div className={twMergeCustom('group relative vl:flex', className)} data-tid={TIDs.header_cart}>
                {cartLoader}
                {cartLink}
            </div>
        );
    }

    return (
        <>
            {/* biome-ignore lint/a11y/useSemanticElements: The cart wrapper coordinates hover state and nested interactive controls, so it cannot be replaced with a single semantic button. */}
            <div
                aria-expanded={isActive}
                aria-haspopup="menu"
                aria-label={cartAccessibleLabel}
                data-tid={TIDs.header_cart}
                role="button"
                tabIndex={0}
                className={twMergeCustom(
                    'group relative vl:flex outline-hidden group-has-[[aria-haspopup=menu][aria-expanded=true]]/header:z-aboveOverlay',
                    className,
                )}
                onClick={() => !isDesktop && setIsActive(!isActive)}
                onKeyDown={(e) => handleOnKeyDown(e)}
                onMouseEnter={() => isDesktop && setIsActive(true)}
                onMouseLeave={() => isDesktop && setIsActive(false)}
                onTouchEnd={(e) => {
                    if (!isActive) {
                        e.preventDefault();
                        setIsActive(!isActive);
                    }
                }}
            >
                {cartLoader}
                {cartLink}

                <button
                    aria-expanded={isActive}
                    aria-haspopup="menu"
                    aria-label={cartAccessibleLabel}
                    tabIndex={-1}
                    title={t('Cart')}
                    className={twJoin(
                        'flex vl:hidden h-full w-full cursor-pointer items-center justify-center rounded-control border p-3 text-lg no-underline transition-colors hover:no-underline',
                        'border-button-primary-border-default bg-button-primary-bg-default text-button-primary-text-default',
                        isActiveDelayed &&
                            'hover:border-button-primary-border-hovered hover:bg-button-primary-bg-hovered hover:text-button-primary-text-hovered',
                        'active:border-button-primary-border-active active:bg-button-primary-bg-active active:text-button-primary-text-active',
                        'group-focus-visible:bg-focus-background group-focus-visible:text-text-default',
                    )}
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                >
                    <CartIcon className="size-6" />
                    <CartCount count={cart?.items.length ?? 0} />
                </button>

                <Drawer
                    className="flex w-full min-w-0 max-w-137 flex-col overflow-hidden"
                    isActive={isActive}
                    setIsActive={setIsActive}
                    title={t('Cart')}
                >
                    <CartInHeaderList hideFocusTrap isDrawer />
                </Drawer>

                <CartInHeaderPopover isActive={isActiveDelayed}>
                    <CartInHeaderList />
                </CartInHeaderPopover>
            </div>

            {isDesktop && (
                <Overlay
                    shouldDisablePointerEventsOnExit
                    isActive={isActiveDelayed}
                    onClick={() => setIsActive(false)}
                />
            )}
        </>
    );
};

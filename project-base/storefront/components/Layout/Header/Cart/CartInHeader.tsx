import { Drawer } from 'components/Basic/Drawer/Drawer';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { Overlay } from 'components/Basic/Overlay/Overlay';
import { HEADER_PANEL_OPEN_DELAY } from 'components/Layout/Header/headerUtils';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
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
import { CartInHeaderTile } from './CartInHeaderTile';

// the whole cart is the group, so the tile stays hovered while the customer moves over the popover
const emptyCartTileTwClassName =
    'transition-colors group-hover:bg-header-cart-background-hovered group-active:bg-header-cart-background-active';

// a cart with products is the primary button, so the customer sees at a glance that it waits for the order
const filledCartTileTwClassName = twJoin(
    'bg-button-primary-bg-default text-button-primary-text-default transition-colors',
    'group-hover:bg-button-primary-bg-hovered group-hover:text-button-primary-text-hovered',
    'group-active:bg-button-primary-bg-active group-active:text-button-primary-text-active',
);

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

    const emptyCartRef = useRef<HTMLDivElement>(null);
    const cartButtonRef = useRef<HTMLButtonElement>(null);
    // React reports no blur of a removed element, so this still says true after the button replaces the focused link
    const isCartLinkFocusedRef = useRef(false);
    const [isActive, setIsActive] = useState(false);
    const [shouldOpenImmediately, setShouldOpenImmediately] = useState(false);
    const popoverOpenDelay = isActive && !shouldOpenImmediately ? HEADER_PANEL_OPEN_DELAY : 0;
    const isActiveDelayed = useDebounce(isActive, popoverOpenDelay);
    const isDesktop = useMediaMin('vl');

    const isCartEmpty = !cart?.items.length;

    const cartPrice =
        cart?.items.length && isPriceVisible(cart.totalItemsPrice.priceWithVat)
            ? formatPrice(cart.totalItemsPrice.priceWithVat, { explicitZero: true })
            : undefined;

    const getCartAccessibleLabel = () => {
        if (cart?.items.length) {
            return t('Cart, {{ count }} items, {{ price }}. Show cart popup', {
                ns: 'accessibility',
                count: cart.items.length,
                price: cartPrice ?? t('price hidden'),
            });
        }

        // the cart is not loaded yet, so it is not known to be empty
        if (isCartFetchingOrUnavailable) {
            return t('Cart');
        }

        return t('Empty cart. Go to cart page', { ns: 'accessibility' });
    };
    const cartAccessibleLabel = getCartAccessibleLabel();

    useEffect(() => {
        const hasLostFocusWithLink = isCartLinkFocusedRef.current && document.activeElement === document.body;
        isCartLinkFocusedRef.current = false;

        if (!isCartEmpty) {
            // a slowly loaded cart replaces the focused link with the button, so the focus moves to the button
            if (hasLostFocusWithLink) {
                cartButtonRef.current?.focus({ preventScroll: true });
            }

            return;
        }

        // removing the last product closes the popover with the focused control, so the focus stays on the cart link
        const hasLostFocusWithPopover = isActive && document.activeElement === document.body;
        if (hasLostFocusWithPopover) {
            emptyCartRef.current?.querySelector('a')?.focus({ preventScroll: true });
        }

        // an empty cart has no popover, so the popover stays closed until the customer opens it again
        setIsActive(false);
    }, [isCartEmpty]);

    const trackCartLinkFocus = (event: React.FocusEvent<HTMLAnchorElement>) => {
        isCartLinkFocusedRef.current = event.type === 'focus';
    };

    // the button asks for the cart on purpose, so it does not wait like a passing pointer
    const toggleCart = () => {
        setShouldOpenImmediately(true);
        // toggles what the customer sees, so it also opens a popover that still waits for the hover delay
        setIsActive(!isActiveDelayed);
    };

    const closeOnEscape = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Escape' || !isActive) {
            return;
        }

        // the focused control closes together with the popover, so the focus returns to the button that opened it,
        // the state is flushed first to release the focus trap, which would take the focus back
        flushSync(() => setIsActive(false));
        cartButtonRef.current?.focus({ preventScroll: true });
    };

    const openOnHover = () => {
        if (!isDesktop) {
            return;
        }

        setShouldOpenImmediately(false);
        setIsActive(true);
    };

    // a tap asks for the cart on purpose like the keyboard, so the first tap opens it at once instead of the cart page
    const openOnTouch = (event: React.TouchEvent<HTMLDivElement>) => {
        if (isActive) {
            return;
        }

        event.preventDefault();
        setShouldOpenImmediately(true);
        setIsActive(true);
    };

    // only a cart with products opens, its tile keeps the hover look while open, also when the keyboard opened it
    const cartTileTwClassName = isCartEmpty
        ? emptyCartTileTwClassName
        : twJoin(filledCartTileTwClassName, isActiveDelayed && 'bg-button-primary-bg-hovered');

    const cartLink = (
        <ExtendedNextLink
            // a cart with products is announced and focused by its button, the link is a shortcut for the mouse
            aria-hidden={isCartEmpty ? undefined : true}
            aria-label={isCartEmpty ? cartAccessibleLabel : undefined}
            className={twJoin(
                'vl:flex rounded-control hidden no-underline hover:no-underline',
                'peer-focus-visible:*:bg-focus-background! peer-focus-visible:*:text-text-default!',
            )}
            href={cartUrl}
            skeletonType="cart"
            tabIndex={isCartEmpty ? undefined : -1}
            tid={TIDs.header_cart_link}
            onBlur={trackCartLinkFocus}
            onFocus={trackCartLinkFocus}
        >
            <CartInHeaderTile
                className={cartTileTwClassName}
                count={cart?.items.length ?? 0}
                isCompact={isCompact}
                price={cartPrice}
            />
        </ExtendedNextLink>
    );

    // an empty cart has nothing to preview, so it is only a link to the cart page, without the popover
    if (isCartEmpty) {
        return (
            <div
                ref={emptyCartRef}
                className={twMergeCustom('group vl:flex relative', className)}
                data-tid={TIDs.header_cart}
            >
                {cartLink}
            </div>
        );
    }

    return (
        <>
            {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/noNoninteractiveElementInteractions: The wrapper only follows the pointer over the cart and its popover, the button inside is the control. */}
            <div
                data-tid={TIDs.header_cart}
                className={twMergeCustom(
                    'group vl:flex group-has-[[aria-haspopup=menu][aria-expanded=true]]/header:z-aboveOverlay relative',
                    className,
                )}
                onKeyDown={closeOnEscape}
                onMouseEnter={openOnHover}
                onMouseLeave={() => isDesktop && setIsActive(false)}
                onTouchEnd={openOnTouch}
            >
                <button
                    ref={cartButtonRef}
                    aria-expanded={isActive}
                    aria-haspopup="menu"
                    aria-label={cartAccessibleLabel}
                    data-tid={TIDs.header_cart_button}
                    title={t('Cart')}
                    className={twJoin(
                        // on desktop it lies invisible over the link, which shows its focus and takes the mouse
                        'peer vl:pointer-events-none vl:absolute vl:inset-0 vl:opacity-0',
                        'rounded-control flex h-full w-full cursor-pointer items-center justify-center border p-3 text-lg no-underline transition-colors hover:no-underline',
                        'border-button-primary-border-default bg-button-primary-bg-default text-button-primary-text-default',
                        isActiveDelayed &&
                            'hover:border-button-primary-border-hovered hover:bg-button-primary-bg-hovered hover:text-button-primary-text-hovered',
                        'active:border-button-primary-border-active active:bg-button-primary-bg-active active:text-button-primary-text-active',
                        'focus-visible:bg-focus-background focus-visible:text-text-default',
                    )}
                    type="button"
                    onClick={toggleCart}
                >
                    <CartIcon className="size-6" />
                    <CartCount count={cart?.items.length ?? 0} />
                </button>

                {cartLink}

                <Drawer
                    className="flex w-full max-w-137 min-w-0 flex-col overflow-hidden"
                    isActive={isActive}
                    setIsActive={setIsActive}
                    title={t('Cart')}
                >
                    <CartInHeaderList hideFocusTrap isDrawer />
                </Drawer>

                <CartInHeaderPopover isActive={isActiveDelayed}>
                    <CartInHeaderList hideFocusTrap={!isActive} />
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

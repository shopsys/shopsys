import { render, screen } from '@testing-library/react';
import WishlistPage from 'pages/wishlist';
import type { ReactNode } from 'react';
import type { ServerSidePropsType } from 'utils/serverSide/initServerSideProps';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    isUserLoggedIn: false,
}));

type LayoutMockProps = { children: ReactNode; breadcrumbs: { name: string }[] };

const renderBreadcrumbs = (breadcrumbs: { name: string }[]) => breadcrumbs.map(({ name }) => name).join(' > ');

// The page reads none of its server-side props itself, they are consumed by the app shell
const renderWishlistPage = () => render(<WishlistPage {...({} as ServerSidePropsType)} />);

vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({
    getServerSidePropsWrapper: (callback: unknown) => callback,
}));

vi.mock('components/Layout/CommonLayout', () => ({
    CommonLayout: ({ children, breadcrumbs }: LayoutMockProps) => (
        <div data-breadcrumbs={renderBreadcrumbs(breadcrumbs)} data-testid="common-layout">
            {children}
        </div>
    ),
}));

vi.mock('components/Layout/CustomerLayout', () => ({
    CustomerLayout: ({ children, breadcrumbs }: LayoutMockProps) => (
        <div data-breadcrumbs={renderBreadcrumbs(breadcrumbs)} data-testid="customer-layout">
            {children}
        </div>
    ),
}));

vi.mock('components/Pages/Wishlist/Wishlist', () => ({
    Wishlist: ({ isInCustomerAccount = false }: { isInCustomerAccount?: boolean }) => (
        <div data-in-customer-account={isInCustomerAccount} data-testid="wishlist" />
    ),
}));

vi.mock('components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts', () => ({
    DeferredLastVisitedProducts: () => <div data-testid="last-visited-products" />,
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://test1.example.com/' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/wishlist'],
}));

vi.mock('utils/auth/useIsUserLoggedIn', () => ({
    useIsUserLoggedIn: () => mocks.isUserLoggedIn,
}));

vi.mock('utils/user/useCustomerBreadcrumbs', () => ({
    useCustomerBreadcrumbs: (items: { name: string }[]) =>
        mocks.isUserLoggedIn ? [{ name: 'Account overview' }, ...items] : items,
}));

vi.mock('gtm/factories/useGtmStaticPageReadyEvent', () => ({
    useGtmStaticPageReadyEvent: () => undefined,
}));

vi.mock('gtm/utils/pageReadyEvents/useGtmPageReadyEvent', () => ({
    useGtmPageReadyEvent: () => undefined,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

describe('wishlist page layout', () => {
    beforeEach(() => {
        mocks.isUserLoggedIn = false;
    });

    test('shows the wishlist of a logged-in user inside the customer account', () => {
        mocks.isUserLoggedIn = true;

        renderWishlistPage();

        const customerLayout = screen.getByTestId('customer-layout');

        expect(customerLayout).toHaveAttribute('data-breadcrumbs', 'Account overview > Wishlist');
        expect(screen.getByTestId('wishlist')).toHaveAttribute('data-in-customer-account', 'true');
        expect(screen.queryByTestId('common-layout')).not.toBeInTheDocument();
        expect(screen.queryByTestId('last-visited-products')).not.toBeInTheDocument();
    });

    test('shows the wishlist of a guest as a standalone page with last visited products', () => {
        renderWishlistPage();

        expect(screen.getByTestId('common-layout')).toHaveAttribute('data-breadcrumbs', 'Wishlist');
        expect(screen.getByTestId('wishlist')).toHaveAttribute('data-in-customer-account', 'false');
        expect(screen.getByTestId('last-visited-products')).toBeInTheDocument();
        expect(screen.queryByTestId('customer-layout')).not.toBeInTheDocument();
    });
});

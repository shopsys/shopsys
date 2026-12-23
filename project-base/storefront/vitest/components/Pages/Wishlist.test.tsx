import { fireEvent, render, screen, within } from '@testing-library/react';
import { Wishlist } from 'components/Pages/Wishlist/Wishlist';
import { usePaginatedListRef } from 'components/providers/PaginationProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import type { ReactNode } from 'react';
import { getWishlistPageRange } from 'utils/productLists/wishlist/getWishlistPageRange';
import { LOAD_MORE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    query: {} as Record<string, string>,
    push: vi.fn(),
    replace: vi.fn(),
    productCount: 12,
    isProductListFetching: false,
    isLoadingMoreProducts: false,
    hasProductListError: false,
    partialProductCount: undefined as number | undefined,
    canCreateOrder: true,
    addProductsToCart: vi.fn(),
}));

vi.mock('next/router', () => ({
    useRouter: () => ({
        pathname: '/wishlist',
        asPath: '/wishlist',
        query: mocks.query,
        push: mocks.push,
        replace: mocks.replace,
    }),
}));

vi.mock('utils/ui/useScrollRestoration', () => ({
    useScrollRestoration: () => undefined,
}));

vi.mock('components/Basic/Icon/HeartIcon', () => ({
    HeartIcon: () => null,
}));

vi.mock('components/Basic/Icon/TrashCanIcon', () => ({
    TrashCanIcon: () => null,
}));

vi.mock('components/Basic/Icon/CartIcon', () => ({
    CartIcon: () => null,
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canCreateOrder: mocks.canCreateOrder }),
}));

vi.mock('components/providers/ProductListsProvider', () => ({
    useProductLists: () => ({
        lists: {
            WISHLIST: {
                summary: { productUuids: Array.from({ length: mocks.productCount }, (_, i) => `product-${i}`) },
            },
        },
    }),
}));

vi.mock('utils/cart/useAddProductsToCart', () => ({
    useAddProductsToCart: () => ({ addProductsToCart: mocks.addProductsToCart, isAddingProductsToCart: false }),
}));

vi.mock('components/Blocks/Product/ProductsList/ProductListViewModeToggle', () => ({
    ProductListViewModeToggle: () => <div data-testid="product-list-view-mode-toggle" />,
}));

vi.mock('components/Blocks/Product/ProductsList/ProductsList', () => ({
    ProductsList: ({
        products,
        isLoadingMoreProducts,
        totalCount,
        gridVariant,
    }: {
        products: { uuid: string }[];
        isLoadingMoreProducts?: boolean;
        totalCount?: number;
        gridVariant?: string;
    }) => {
        const listRef = usePaginatedListRef();
        return (
            <ul data-grid-variant={gridVariant} data-testid="products-list" ref={listRef}>
                {products.map((product) => (
                    <li key={product.uuid}>
                        <a href={`/${product.uuid}`} data-pagination-item-link>
                            {product.uuid}
                        </a>
                    </li>
                ))}
                {isLoadingMoreProducts && <li>loading more of {totalCount}</li>}
            </ul>
        );
    },
}));

vi.mock('components/Blocks/Skeleton/SkeletonModuleWishlist', () => ({
    SkeletonModuleWishlist: () => null,
}));

vi.mock('components/Forms/Button/Button', () => ({
    Button: ({
        children,
        className,
        onClick,
        'aria-label': ariaLabel,
    }: {
        children: ReactNode;
        className?: string;
        onClick?: () => void;
        'aria-label'?: string;
    }) => (
        <button aria-label={ariaLabel} className={className} type="button" onClick={onClick}>
            {children}
        </button>
    ),
}));

vi.mock('components/Layout/PageHero/PageHero', () => ({
    PageHero: ({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) => (
        <section data-testid="page-hero">
            <h1>{title}</h1>
            <p>{description}</p>
            {actions}
        </section>
    ),
}));

vi.mock('components/Layout/VerticalStack/VerticalStack', () => ({
    VerticalStack: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('next/dynamic', () => ({
    default: () => () => null,
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (store: { updatePortalContent: ReturnType<typeof vi.fn> }) => unknown) =>
        selector({ updatePortalContent: vi.fn() }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, values?: Record<string, unknown>) =>
            key.replace(/\{\{ (\w+) \}\}/g, (_, name: string) => String(values?.[name] ?? name)),
    }),
}));

vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlist: () => ({ removeWishlist: vi.fn() }),
    useWishlistPage: (requestedPage: number, requestedLoadMore: number) => {
        const range = getWishlistPageRange(requestedPage, requestedLoadMore, mocks.productCount);
        return {
            ...range,
            totalCount: mocks.productCount,
            isProductListFetching: mocks.isProductListFetching,
            isLoadingMoreProducts: mocks.isLoadingMoreProducts,
            hasProductListError: mocks.hasProductListError,
            wishlist:
                mocks.hasProductListError && mocks.partialProductCount === undefined
                    ? undefined
                    : {
                          products: Array.from({ length: mocks.productCount }, (_, i) => ({
                              uuid: `product-${i}`,
                          })).slice(
                              range.offset,
                              range.offset + (mocks.partialProductCount ?? DEFAULT_PAGE_SIZE * (range.loadMore + 1)),
                          ),
                      },
        };
    },
}));

describe('Wishlist', () => {
    beforeEach(() => {
        mocks.query = {};
        mocks.productCount = 12;
        mocks.isProductListFetching = false;
        mocks.isLoadingMoreProducts = false;
        mocks.hasProductListError = false;
        mocks.partialProductCount = undefined;
        mocks.canCreateOrder = true;
        mocks.addProductsToCart.mockReset();
    });

    test('renders the product list view mode toggle for a non-empty wishlist', () => {
        render(<Wishlist />);

        expect(screen.getByTestId('product-list-view-mode-toggle')).toBeInTheDocument();
        expect(screen.getByTestId('products-list')).toBeInTheDocument();
    });

    test('keeps the title and compact remove button in the same row', () => {
        render(<Wishlist />);

        const title = screen.getByRole('heading', { name: 'Wishlist' });
        const removeButton = screen.getByRole('button', { name: 'Remove all product from wishlist' });

        expect(title.parentElement).toContainElement(removeButton);
        expect(removeButton).toHaveTextContent('Remove all');
    });

    test('adds every product of the wishlist to the cart, not only the shown page', () => {
        mocks.productCount = 65;

        render(<Wishlist />);
        fireEvent.click(screen.getByRole('button', { name: 'Add all to cart' }));

        expect(mocks.addProductsToCart).toHaveBeenCalledExactlyOnceWith(
            Array.from({ length: 65 }, (_, i) => `product-${i}`),
        );
    });

    test('offers adding all products to the cart only to a customer who can create an order', () => {
        mocks.canCreateOrder = false;

        render(<Wishlist isInCustomerAccount />);

        expect(screen.queryByRole('button', { name: 'Add all to cart' })).not.toBeInTheDocument();
    });

    test('renders the product count and view toggle in the controls row', () => {
        render(<Wishlist />);

        const productCount = screen.getByText('12 products count');
        const viewModeToggle = screen.getByTestId('product-list-view-mode-toggle');

        expect(viewModeToggle.parentElement).toBe(productCount.parentElement);
    });

    test('introduces the wishlist in the customer account like the other account pages', () => {
        render(<Wishlist isInCustomerAccount />);

        expect(screen.getByRole('heading', { name: 'Wishlist' })).toBeInTheDocument();
        expect(screen.getByText('Products you have saved for later.')).toBeInTheDocument();
    });

    test('puts both list actions in the page hero and keeps the count and view toggle below it in the customer account', () => {
        render(<Wishlist isInCustomerAccount />);

        const pageHero = screen.getByTestId('page-hero');
        const addAllButton = screen.getByRole('button', { name: 'Add all to cart' });
        const removeAllButton = screen.getByRole('button', { name: 'Remove all product from wishlist' });
        const controlsRow = screen.getByTestId('product-list-view-mode-toggle').parentElement;

        expect(pageHero).toContainElement(addAllButton);
        expect(pageHero).toContainElement(removeAllButton);
        expect(addAllButton.compareDocumentPosition(removeAllButton)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(controlsRow).toContainElement(screen.getByText('12 products count'));
        expect(controlsRow).not.toContainElement(removeAllButton);
    });

    test('lays the products out in the narrow grid in the customer account', () => {
        const { rerender } = render(<Wishlist />);

        expect(screen.getByTestId('products-list')).toHaveAttribute('data-grid-variant', 'default');

        rerender(<Wishlist isInCustomerAccount />);

        expect(screen.getByTestId('products-list')).toHaveAttribute('data-grid-variant', 'narrow');
    });

    test('renders only the first 30 products and keeps the full wishlist count', () => {
        mocks.productCount = 65;

        render(<Wishlist />);

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(30);
        expect(screen.getByText('product-0')).toBeInTheDocument();
        expect(screen.queryByText('product-30')).not.toBeInTheDocument();
        expect(screen.getByText('65 products count')).toBeInTheDocument();
        expect(screen.getByRole('navigation', { name: 'Pagination navigation' })).toBeInTheDocument();
    });

    test('opens a page from the URL and changes pages through the shared pagination', () => {
        mocks.productCount = 65;
        mocks.query = { page: '2' };
        const { rerender } = render(<Wishlist />);

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(30);
        expect(screen.getByText('product-30')).toBeInTheDocument();
        expect(screen.queryByText('product-0')).not.toBeInTheDocument();
        expect(screen.queryByText('product-60')).not.toBeInTheDocument();

        const pageLink = screen.getByRole('link', { name: 'Go to page 3' });
        pageLink.focus();
        fireEvent.click(pageLink);

        expect(mocks.push).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: { page: '3' } },
            { pathname: '/wishlist', query: { page: '3' } },
            { shallow: true },
        );

        mocks.query = { page: '3' };
        mocks.isProductListFetching = true;
        rerender(<Wishlist />);
        expect(pageLink).toHaveFocus();

        mocks.isProductListFetching = false;
        rerender(<Wishlist />);
        expect(pageLink).toHaveFocus();

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(5);
        expect(screen.getByText('product-60')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Load/ })).not.toBeInTheDocument();
    });

    test('loads more products and resets the loaded range when switching pages', () => {
        mocks.productCount = 65;
        const { rerender } = render(<Wishlist />);

        fireEvent.click(screen.getByRole('button', { name: 'Load 30 more products count' }));

        expect(mocks.push).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: { [LOAD_MORE_QUERY_PARAMETER_NAME]: '1' } },
            { pathname: '/wishlist', query: { [LOAD_MORE_QUERY_PARAMETER_NAME]: '1' } },
            { shallow: true },
        );

        mocks.query = { [LOAD_MORE_QUERY_PARAMETER_NAME]: '1' };
        rerender(<Wishlist />);

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(60);
        expect(screen.getByRole('button', { name: 'Load 5 more products count' })).toBeInTheDocument();

        fireEvent.click(screen.getByRole('link', { name: 'Go to page 3' }));

        expect(mocks.push).toHaveBeenLastCalledWith(
            { pathname: '/wishlist', query: { page: '3' } },
            { pathname: '/wishlist', query: { page: '3' } },
            { shallow: true },
        );
    });

    test.each([false, true])('restores focus after the last load unless focus moved elsewhere (%s)', (moveFocus) => {
        mocks.productCount = 65;
        mocks.query = { page: '2' };
        const { rerender } = render(<Wishlist />);
        const button = screen.getByRole('button', { name: 'Load 5 more products count' });
        button.focus();
        fireEvent.click(button);

        mocks.query = { page: '2', lm: '1' };
        mocks.partialProductCount = DEFAULT_PAGE_SIZE;
        mocks.isLoadingMoreProducts = true;
        rerender(<Wishlist />);
        expect(button).not.toBeInTheDocument();
        expect(screen.queryByText('product-60')).not.toBeInTheDocument();
        const previousPage = screen.getByRole('link', { name: 'Go to page 1' });
        if (moveFocus) {
            previousPage.focus();
        }

        mocks.partialProductCount = undefined;
        mocks.isLoadingMoreProducts = false;
        rerender(<Wishlist />);
        expect(moveFocus ? previousPage : screen.getByText('product-60')).toHaveFocus();
    });

    test('returns to the previous page after removing the last product on a page', () => {
        mocks.productCount = 61;
        mocks.query = { page: '3' };
        const { rerender } = render(<Wishlist />);

        expect(screen.getByText('product-60')).toBeInTheDocument();

        mocks.productCount = 60;
        rerender(<Wishlist />);

        expect(screen.getByText('product-30')).toBeInTheDocument();
        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(30);
        expect(mocks.push).not.toHaveBeenCalled();
        expect(mocks.replace).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: { page: '2' } },
            { pathname: '/wishlist', query: { page: '2' } },
            { shallow: true },
        );
    });

    test.each(['0', '-1', '1.5', 'invalid', 'Infinity'])('normalizes an invalid page %s', (page) => {
        mocks.productCount = 65;
        mocks.query = { page };

        render(<Wishlist />);

        expect(screen.getByText('product-0')).toBeInTheDocument();
        expect(mocks.replace).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: {} },
            { pathname: '/wishlist', query: {} },
            { shallow: true },
        );
    });

    test('clamps a page beyond the last page', () => {
        mocks.productCount = 65;
        mocks.query = { page: '10' };

        render(<Wishlist />);

        expect(screen.getByText('product-60')).toBeInTheDocument();
        expect(mocks.replace).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: { page: '3' } },
            { pathname: '/wishlist', query: { page: '3' } },
            { shallow: true },
        );
    });

    test('keeps the displayed products while more products are loaded', () => {
        mocks.productCount = 65;
        mocks.query = { [LOAD_MORE_QUERY_PARAMETER_NAME]: '1' };
        mocks.partialProductCount = 30;
        mocks.isLoadingMoreProducts = true;

        render(<Wishlist />);

        expect(screen.getByText('product-29')).toBeInTheDocument();
        expect(screen.getByText('loading more of 65')).toBeInTheDocument();
        expect(screen.getByText('65 products count')).toBeInTheDocument();
        expect(mocks.replace).not.toHaveBeenCalled();
    });

    test('does not change the requested page while the wishlist is loading', () => {
        mocks.query = { page: '3' };
        mocks.productCount = 0;
        mocks.isProductListFetching = true;

        render(<Wishlist />);

        expect(mocks.replace).not.toHaveBeenCalled();
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    test('preserves a requested page after loading fails and restores its products on recovery', () => {
        mocks.query = { page: '3' };
        mocks.productCount = 0;
        mocks.hasProductListError = true;
        const { rerender } = render(<Wishlist />);

        expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
        expect(screen.queryByText(/Your wishlist is feeling empty/)).not.toBeInTheDocument();
        expect(mocks.replace).not.toHaveBeenCalled();

        mocks.hasProductListError = false;
        mocks.productCount = 65;
        rerender(<Wishlist />);

        expect(screen.getByText('product-60')).toBeInTheDocument();
        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(5);
        expect(mocks.replace).not.toHaveBeenCalled();
    });

    test('shows a partial page failure without presenting unloaded pages as complete', () => {
        mocks.query = { lm: '3' };
        mocks.productCount = 120;
        mocks.partialProductCount = 30;
        mocks.hasProductListError = true;
        const { rerender } = render(<Wishlist />);

        expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(30);
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
        expect(mocks.push).not.toHaveBeenCalled();

        mocks.hasProductListError = false;
        mocks.partialProductCount = undefined;
        rerender(<Wishlist />);

        expect(screen.queryByText('Something went wrong.')).not.toBeInTheDocument();
        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(120);
    });

    test('hides pagination for a wishlist that fits on one page', () => {
        mocks.productCount = 30;

        render(<Wishlist />);

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(30);
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    test('shows the empty state and resets pagination after clearing the wishlist', () => {
        mocks.productCount = 65;
        mocks.query = { page: '3' };
        const { rerender } = render(<Wishlist />);

        mocks.productCount = 0;
        rerender(<Wishlist />);

        expect(screen.getByText(/Your wishlist is feeling empty/)).toBeInTheDocument();
        expect(screen.queryByTestId('products-list')).not.toBeInTheDocument();
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
        expect(mocks.replace).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: {} },
            { pathname: '/wishlist', query: {} },
            { shallow: true },
        );
    });

    test.each(['-1', '1.5', 'invalid', 'Infinity'])('normalizes an invalid load-more value %s', (loadMore) => {
        mocks.productCount = 65;
        mocks.query = { page: '2', [LOAD_MORE_QUERY_PARAMETER_NAME]: loadMore };

        render(<Wishlist />);

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(30);
        expect(screen.getByText('product-30')).toBeInTheDocument();
        expect(mocks.replace).toHaveBeenCalledWith(
            { pathname: '/wishlist', query: { page: '2' } },
            { pathname: '/wishlist', query: { page: '2' } },
            { shallow: true },
        );
        expect(mocks.push).not.toHaveBeenCalled();
    });

    test('loads additional products starting from a later page', () => {
        mocks.productCount = 95;
        mocks.query = { page: '2', [LOAD_MORE_QUERY_PARAMETER_NAME]: '1' };

        render(<Wishlist />);

        expect(within(screen.getByTestId('products-list')).getAllByRole('listitem')).toHaveLength(60);
        expect(screen.getByText('product-30')).toBeInTheDocument();
        expect(screen.getByText('product-89')).toBeInTheDocument();
        expect(screen.queryByText('product-90')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Load 5 more products count' })).toBeInTheDocument();
    });
});

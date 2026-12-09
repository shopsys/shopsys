import { act, fireEvent, screen, within } from '@testing-library/react';
import { ProductComparison } from 'components/Pages/ProductComparison/ProductComparison';
import { TypeProductInProductListFragment } from 'graphql/requests/productLists/fragments/ProductInProductListFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { beforeEach, expect, test, vi } from 'vitest';
import { createProduct } from '../../helpers/productFixture';
import { renderWithTooltipProvider as render } from '../../helpers/renderWithTooltipProvider';

const state = vi.hoisted(() => ({
    products: [] as TypeProductInProductListFragment[],
    openVariantsPopup: vi.fn(),
    toggle: vi.fn(),
    remove: vi.fn(),
    move: vi.fn(),
}));
vi.mock('store/usePersistStore', () => ({ usePersistStore: () => undefined }));
vi.mock('utils/productLists/comparison/useComparisonPage', () => ({
    useComparisonPage: () => ({
        products: state.products,
        isLoading: false,
        emptyStateRef: { current: null },
        handleRemove: state.remove,
        handleRemoveAll: vi.fn(),
        moveProduct: state.move,
    }),
}));
vi.mock('utils/productLists/comparison/useComparison', () => ({
    useComparison: () => ({ toggleProductInComparison: state.toggle }),
}));
vi.mock('components/Blocks/Popup/useOpenProductVariantsPopup', () => ({
    useOpenProductVariantsPopup: () => state.openVariantsPopup,
}));
vi.mock('components/Pages/ProductComparison/ProductComparisonHeadSticky', () => ({
    ProductComparisonHeadSticky: () => null,
}));
vi.mock('components/Pages/ProductComparison/ProductComparisonHeadItem', () => ({
    ProductComparisonHeadItem: ({
        product,
        onMove,
        toggleProductInComparison,
    }: {
        product: TypeProductInProductListFragment;
        onMove: (direction: number) => void;
        toggleProductInComparison: () => void;
    }) => (
        <div>
            <button onClick={() => onMove(-1)}>Move {product.fullName} left</button>
            <button onClick={toggleProductInComparison}>Remove {product.fullName}</button>
        </div>
    ),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: { productName?: string }) =>
            key.replace('{{ productName }}', options?.productName ?? ''),
    }),
}));
const concrete = {
    ...createProduct('Concrete SKU'),
    imagesCount: 0,
    parameters: [],
} as TypeProductInProductListFragment;
const group = {
    ...createProduct('Product family'),
    __typename: 'MainVariant' as const,
    isMainVariant: true,
    variantsCount: 2,
    imagesCount: 0,
    parameters: [],
} as TypeProductInProductListFragment;

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            disconnect() {}
        },
    );
    state.products = [concrete, group];
});

test('keeps a saved group as a selection prompt outside the concrete comparison table', () => {
    render(<ProductComparison />);

    expect(within(screen.getByRole('table')).getByText('Concrete SKU')).toBeInTheDocument();
    expect(within(screen.getByRole('table')).queryByText('Product family')).not.toBeInTheDocument();
    expect(screen.getByText('Choose a specific variant to compare its price and parameters.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Choose a variant to compare' }));

    expect(state.openVariantsPopup).toHaveBeenCalledWith(
        group,
        expect.objectContaining({ gtmProductListName: GtmProductListNameType.product_comparison_page, listIndex: 1 }),
    );
});

test('replaces the saved group only once when more of its variants are added to comparison', () => {
    render(<ProductComparison />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose a variant to compare' }));
    const { onVariantAddedToComparison } = state.openVariantsPopup.mock.calls[0][1];

    act(() => {
        onVariantAddedToComparison();
        onVariantAddedToComparison();
    });

    expect(state.toggle).toHaveBeenCalledOnce();
    expect(state.toggle).toHaveBeenCalledWith(group, GtmProductListNameType.product_comparison_page, 1);
});

test('can remove the saved group and restores focus to a stable heading after its prompt disappears', () => {
    const { rerender } = render(<ProductComparison />);
    const remove = screen.getByRole('button', { name: 'Remove from comparison product Product family' });
    remove.focus();
    fireEvent.click(remove);
    expect(state.remove).toHaveBeenCalledWith(group);

    state.products = [concrete];
    rerender(<ProductComparison />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Choose a variant to compare' })).not.toBeInTheDocument();
});

test('preserves the original position for undo when a saved group precedes the removed SKU', () => {
    state.products = [group, concrete];
    render(<ProductComparison />);

    fireEvent.click(within(screen.getByRole('table')).getByRole('button', { name: 'Remove Concrete SKU' }));

    expect(state.remove).toHaveBeenCalledWith(concrete, group.uuid);
});

test('removing a product before its neighbor finishes moving captures the displayed predecessor', async () => {
    const television = { ...concrete, uuid: 'tv', fullName: 'Television' };
    state.products = [concrete, television];
    let finish!: (success: boolean) => void;
    state.move.mockImplementationOnce(
        () =>
            new Promise<boolean>((resolve) => {
                finish = resolve;
            }),
    );
    render(<ProductComparison />);
    const headers = () =>
        within(screen.getByRole('table'))
            .getAllByRole('columnheader')
            .slice(1, 3)
            .map((header) => header.textContent);
    expect(headers()).toEqual(['Concrete SKU', 'Television']);
    fireEvent.click(screen.getByRole('button', { name: 'Move Television left' }));
    expect(headers()).toEqual(['Television', 'Concrete SKU']);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Concrete SKU' }));
    expect(state.remove).toHaveBeenCalledWith(concrete, television.uuid);
    await act(async () => finish(true));
});

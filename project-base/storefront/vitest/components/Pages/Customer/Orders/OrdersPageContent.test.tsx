import { render, screen } from '@testing-library/react';
import { OrdersPageContent } from 'components/Pages/Customer/Orders/OrdersPageContent';
import { DEFAULT_ORDERS_SIZE } from 'config/constants';
import { useRouter } from 'next/router';
import { createRef } from 'react';
import { expect, test, vi } from 'vitest';

vi.mock('next/router', () => ({ useRouter: vi.fn() }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ fallbackTimezone: 'Europe/Prague' }),
}));

vi.mock('components/Pages/Customer/Orders/OrdersFilter', () => ({ OrdersFilter: () => null }));

vi.mock('components/Pages/Customer/Orders/OrdersContent', () => ({
    OrdersContent: ({ filteredTotalCount }: { filteredTotalCount: number }) => <output>{filteredTotalCount}</output>,
}));

vi.mock('graphql/requests/orders/queries/OrdersQuery.generated', () => ({
    useOrdersQuery: () => [
        {
            fetching: false,
            data: {
                orders: null,
                orderStatusCounts: [
                    { status: { code: 'new', name: 'New' }, count: DEFAULT_ORDERS_SIZE },
                    { status: { code: 'done', name: 'Done' }, count: 1 },
                ],
            },
        },
    ],
}));

test.each([
    [undefined, DEFAULT_ORDERS_SIZE + 1],
    ['new', DEFAULT_ORDERS_SIZE],
] as const)('supplies the pagination total for status %s while only status counts are cached', (status, total) => {
    vi.mocked(useRouter, { partial: true }).mockReturnValue({ query: { page: '2', status } });

    render(<OrdersPageContent paginationScrollTargetRef={createRef<HTMLDivElement>()} />);

    expect(screen.getByRole('status')).toHaveTextContent(String(total));
});

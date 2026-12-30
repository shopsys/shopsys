import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { pushQueries } from 'utils/queryParams/pushQueries';
import { expect, it, vi } from 'vitest';

vi.mock('next/router', () => ({ useRouter: () => ({ asPath: '/electronics', query: {} }) }));
vi.mock('utils/queryParams/pushQueries', () => ({ pushQueries: vi.fn() }));
vi.mock('utils/ui/useMediaMin', () => ({ useMediaMin: () => true }));
vi.mock('utils/ui/useScrollRestoration', () => ({ useScrollRestoration: vi.fn() }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

it('keeps focus on Load more and ignores repeated activation until loading finishes', async () => {
    const user = userEvent.setup();
    const pagination = (isLoadingMore: boolean) => (
        <PaginationProvider paginationScrollTargetRef={null}>
            <Pagination hasNextPage isWithLoadMore isLoadingMore={isLoadingMore} pageSize={10} totalCount={40} />
        </PaginationProvider>
    );
    const { rerender } = render(pagination(false));
    const button = screen.getByRole('button');
    button.focus();
    await user.keyboard('{Enter}');
    expect(pushQueries).toHaveBeenCalledTimes(1);

    rerender(pagination(true));
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.keyboard('{Enter}');
    expect(pushQueries).toHaveBeenCalledTimes(1);

    rerender(pagination(false));
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(pushQueries).toHaveBeenCalledTimes(2);
});

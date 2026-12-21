import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PageSearch } from 'components/Blocks/PageSearch/PageSearch';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    updatePageLoadingState: vi.fn(),
}));

vi.mock('next/router', () => ({
    useRouter: () => ({ push: mocks.push }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/search'],
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (store: { updatePageLoadingState: typeof mocks.updatePageLoadingState }) => unknown) =>
        selector({ updatePageLoadingState: mocks.updatePageLoadingState }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

describe('PageSearch', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('opens the search page with the typed query', async () => {
        const user = userEvent.setup();
        render(<PageSearch inputId="page-search" />);

        await user.type(screen.getByRole('searchbox'), 'kettle{Enter}');

        expect(mocks.push).toHaveBeenCalledWith({ pathname: '/search', query: { q: 'kettle' } });
    });

    test('stays on the page when nothing was typed', async () => {
        const user = userEvent.setup();
        render(<PageSearch inputId="page-search" />);

        await user.type(screen.getByRole('searchbox'), '   {Enter}');
        await user.click(screen.getByRole('button', { name: 'Go to search page' }));

        expect(mocks.push).not.toHaveBeenCalled();
    });
});

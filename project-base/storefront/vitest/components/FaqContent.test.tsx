import { render, screen } from '@testing-library/react';
import { FaqContent } from 'components/Pages/Faq/FaqContent';
import type { TypeFaqItemsQuery } from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import { expect, test, vi } from 'vitest';

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://shop.example' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrl', () => ({
    getInternationalizedStaticUrl: (path: string) => (path === '/faq' ? '/otazky-a-odpovedi' : '/kontaktni-formular'),
}));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => 1 }));

const { useFaqItemsQuery } = vi.hoisted(() => ({
    useFaqItemsQuery: vi.fn<() => { data?: TypeFaqItemsQuery; error?: Error }[]>(() => [
        { data: { faqItems: { totalCount: 0, edges: [] } } },
    ]),
}));
vi.mock('graphql/requests/faq/queries/FaqItemsQuery.generated', () => ({
    useFaqItemsQuery,
}));

test('shows a loading skeleton while waiting for questions', () => {
    useFaqItemsQuery.mockReturnValueOnce([{}]);
    render(<FaqContent />);
    expect(screen.getByRole('status')).toBeInTheDocument();
});

test('offers customer support when questions fail to load', () => {
    useFaqItemsQuery.mockReturnValueOnce([{ error: new Error('Request failed') }]);
    render(<FaqContent />);
    expect(screen.getByText('Questions could not be loaded. You can still contact us.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Write to us' })).toHaveAttribute('href', '/kontaktni-formular');
});

test('offers customer support when the domain has no published questions', () => {
    const { container } = render(<FaqContent />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Questions and answers');
    expect(screen.getByRole('link', { name: 'Write to us' })).toHaveAttribute('href', '/kontaktni-formular');
    expect(container.querySelector('summary')).toBeNull();
});

test('offers customer support below published questions', () => {
    const node = { uuid: 'first', question: 'When?', answer: 'Today' };
    useFaqItemsQuery.mockReturnValueOnce([{ data: { faqItems: { totalCount: 1, edges: [{ node }] } } }]);
    render(<FaqContent />);

    const contactLink = screen.getByRole('link', { name: 'Write to us' });
    expect(screen.getByText('When?')).toAppearBefore(contactLink);
    expect(contactLink).toHaveAttribute('href', '/kontaktni-formular');
});

test('links back to the first FAQ page when a requested page no longer exists', () => {
    useFaqItemsQuery.mockReturnValueOnce([{ data: { faqItems: { totalCount: 1, edges: [] } } }]);
    render(<FaqContent />);

    expect(screen.getByRole('link', { name: 'Questions and answers' })).toHaveAttribute('href', '/otazky-a-odpovedi');
});

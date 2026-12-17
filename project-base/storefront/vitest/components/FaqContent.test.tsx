import { render, screen } from '@testing-library/react';
import { FaqContent } from 'components/Pages/Faq/FaqContent';
import { expect, test, vi } from 'vitest';

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://shop.example' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrl', () => ({
    getInternationalizedStaticUrl: () => '/kontaktni-formular',
}));
vi.mock('graphql/requests/faq/queries/FaqItemsQuery.generated', () => ({
    useFaqItemsQuery: () => [{ data: { faqItems: [] } }],
}));

test('offers customer support when the domain has no published questions', () => {
    const { container } = render(<FaqContent />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Questions and answers');
    expect(screen.getByRole('link', { name: 'Write to us' })).toHaveAttribute('href', '/kontaktni-formular');
    expect(container.querySelector('summary')).toBeNull();
});

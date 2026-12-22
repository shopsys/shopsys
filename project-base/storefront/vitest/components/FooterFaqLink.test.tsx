import { render, screen } from '@testing-library/react';
import { FooterFaqLink } from 'components/Layout/Footer/FooterFaqLink';
import { expect, test, vi } from 'vitest';

const state = vi.hoisted(() => ({ totalCount: 0 }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://shop.example/sk' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrl', () => ({
    getInternationalizedStaticUrl: () => '/otazky-a-odpovede',
}));
vi.mock('graphql/requests/faq/queries/FaqCountQuery.generated', () => ({
    useFaqCountQuery: () => [{ data: { faqItems: state } }],
}));

test('shows the localized FAQ link only when there are published questions', () => {
    const { rerender } = render(<FooterFaqLink />);
    expect(screen.queryByRole('link')).toBeNull();

    state.totalCount = 1;
    rerender(<FooterFaqLink />);
    expect(screen.getByRole('link', { name: 'Questions and answers' })).toHaveAttribute('href', '/otazky-a-odpovede');
});

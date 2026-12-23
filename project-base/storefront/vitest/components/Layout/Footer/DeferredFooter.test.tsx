import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DeferredFooter } from 'components/Layout/Footer/DeferredFooter';
import { ReactNode } from 'react';
import { expect, test, vi } from 'vitest';

const { deferredRender } = vi.hoisted(() => ({ deferredRender: vi.fn(() => false) }));

vi.mock('utils/useDeferredRender', () => ({ useDeferredRender: deferredRender }));
vi.mock('next/dynamic', () => ({ default: () => () => <div>Deferred footer content</div> }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));
vi.mock('components/Layout/Footer/footerUtils', () => ({
    useFooterArticles: () => [
        {
            key: 'shopping',
            title: 'Shopping',
            items: [{ __typename: 'ArticleSite', uuid: 'terms', name: 'Terms', slug: '/terms', external: false }],
        },
    ],
}));
vi.mock('components/Layout/Footer/FooterLayout', () => ({
    FooterLayout: ({ newsletterForm, menu, carriers, socialLinks }: Record<string, ReactNode>) => (
        <>
            {newsletterForm}
            {menu}
            {carriers}
            {socialLinks}
        </>
    ),
}));

test('keeps an article accordion opened before the deferred render open and focused', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DeferredFooter />);
    const accordionButton = screen.getByRole('button', { name: 'Shopping' });

    expect(screen.queryByText('Deferred footer content')).not.toBeInTheDocument();

    await user.click(accordionButton);
    deferredRender.mockReturnValue(true);
    rerender(<DeferredFooter />);

    expect(screen.getAllByText('Deferred footer content')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Shopping' })).toBe(accordionButton);
    expect(accordionButton).toHaveAttribute('aria-expanded', 'true');
    expect(accordionButton).toHaveFocus();
});

import { act, fireEvent, render } from '@testing-library/react';
import { useLayoutEffect } from 'react';
import { renderToString } from 'react-dom/server';
import { FriendlyPagesDestinations } from 'types/friendlyUrl';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const subscribe = vi.fn();
const newsletterMounted = vi.fn();
vi.mock('components/Layout/Footer/NewsletterForm/NewsletterForm', () => ({
    NewsletterForm: () => {
        useLayoutEffect(newsletterMounted, []);

        return (
            <button type="button" onClick={subscribe}>
                Subscribe
            </button>
        );
    },
}));

vi.mock('components/Layout/Footer/NewsletterForm/NewsletterFormPlaceholder', () => ({
    NewsletterFormPlaceholder: () => null,
}));

const router = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/router', () => ({ useRouter: () => router }));
vi.mock('envConfig', () => ({ getPublicConfigProperty: () => true }));
vi.mock('store/useSessionStore', () => ({ useSessionStore: () => false }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('components/Layout/Footer/footerUtils', () => ({
    useFooterArticles: () => [
        {
            key: 'stores',
            title: 'Stores',
            items: [{ __typename: 'ArticleSite', uuid: 'contact', slug: '/contact', name: 'Contact' }],
        },
    ],
}));
vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: React.ComponentProps<'a'>) => <a href={href}>{children}</a>,
}));
vi.mock('components/Layout/Footer/FooterPlaceholder', () => ({ FooterPlaceholder: () => null }));
vi.mock('components/Layout/Footer/FooterExtras', () => ({ FooterExtras: () => null }));
vi.mock('components/Layout/Footer/FooterCopyright', () => ({ FooterCopyright: () => null }));
vi.mock('components/Layout/Footer/FooterContacts', () => ({ FooterContacts: () => null }));

beforeEach(() => {
    // Next.js selects the server implementation of dynamic imports at module initialization.
    vi.stubGlobal('window', undefined);
});
afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

test.each([FriendlyPagesDestinations.article, FriendlyPagesDestinations.blogCategory, '/contact-form'])(
    'renders footer article links in the server HTML for %s',
    async (pathname) => {
        router.pathname = pathname;
        const { DeferredFooter } = await import('components/Layout/Footer/DeferredFooter');
        const { default: Loadable } = await import('next/dist/shared/lib/loadable.shared-runtime');
        await Loadable.preloadAll();

        expect(renderToString(<DeferredFooter />)).toContain('href="/contact">Contact</a>');
    },
);

test('activates the footer and newsletter separately after hydration', async () => {
    router.pathname = FriendlyPagesDestinations.article;
    const { DeferredFooter } = await import('components/Layout/Footer/DeferredFooter');
    const { default: Loadable } = await import('next/dist/shared/lib/loadable.shared-runtime');
    await Loadable.preloadAll();

    const html = renderToString(<DeferredFooter />);
    vi.unstubAllGlobals();
    vi.useFakeTimers();
    const container = document.createElement('div');
    container.innerHTML = html;
    const originalLink = container.querySelector('a');
    expect(originalLink).toHaveAttribute('href', '/contact');

    const originalButton = container.querySelector('button');
    expect(originalButton).toHaveTextContent('Subscribe');
    expect(originalButton?.closest('[inert]')).not.toBeNull();
    expect(originalLink?.closest('[inert]')).toBeNull();

    const onRecoverableError = vi.fn();
    const Page = () => {
        useLayoutEffect(() => {
            expect(container.querySelector('a')).toBe(originalLink);
            expect(newsletterMounted).not.toHaveBeenCalled();
        }, []);

        return <DeferredFooter />;
    };

    const { getByRole } = render(<Page />, { container, hydrate: true, onRecoverableError });

    await act(() => vi.advanceTimersByTimeAsync(149));
    expect(container.querySelector('a')).toBe(originalLink);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(getByRole('link', { name: 'Contact' })).not.toBe(originalLink);

    await act(() => vi.advanceTimersByTimeAsync(149));
    expect(container.querySelector('button')).toBe(originalButton);
    expect(newsletterMounted).not.toHaveBeenCalled();
    expect(document.body).toHaveAttribute('data-deferred-render-pending', '1');
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(document.body).not.toHaveAttribute('data-deferred-render-pending');
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(newsletterMounted).toHaveBeenCalledOnce();
    expect(getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    const subscribeButton = getByRole('button', { name: 'Subscribe' });
    expect(subscribeButton.closest('[inert]')).toBeNull();
    fireEvent.click(subscribeButton);
    expect(subscribe).toHaveBeenCalledOnce();
});

test.each(['/', FriendlyPagesDestinations.category, FriendlyPagesDestinations.product])(
    'enables the newsletter after deferred rendering on %s',
    async (pathname) => {
        router.pathname = pathname;
        const { DeferredFooter } = await import('components/Layout/Footer/DeferredFooter');
        const { default: Loadable } = await import('next/dist/shared/lib/loadable.shared-runtime');
        await Loadable.preloadAll();

        const html = renderToString(<DeferredFooter />);
        vi.unstubAllGlobals();
        vi.useFakeTimers();
        const container = document.createElement('div');
        container.innerHTML = html;
        expect(container.querySelector('button')).toBeNull();

        const { getByRole } = render(<DeferredFooter />, { container, hydrate: true });
        await act(() => vi.runAllTimersAsync());

        const button = getByRole('button', { name: 'Subscribe' });
        expect(button.closest('[inert]')).toBeNull();
        fireEvent.click(button);
        expect(subscribe).toHaveBeenCalledOnce();
    },
);

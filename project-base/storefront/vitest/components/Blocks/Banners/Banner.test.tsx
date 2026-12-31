import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Banner } from 'components/Blocks/Banners/Banner';
import { BannersSlider } from 'components/Blocks/Banners/BannersSlider';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import type { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { describe, expect, test, vi } from 'vitest';

import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('gtm/utils/pageReadyEvents/useGtmPromotionListViewEvent', () => ({
    useGtmPromotionListViewEvent: vi.fn(),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

const banner = {
    __typename: 'SliderItem',
    uuid: '8e6a3287-e691-457a-baf4-6ca6a67e10ac',
    name: 'Shopsys Platform',
    link: 'https://www.shopsys.com',
    routeName: null,
    description: 'Build scalable B2C and B2B stores on an open commerce platform designed for complex projects.',
    buttonText: null,
    rgbBackgroundColor: '#ffffff',
    opacity: 1,
    webMainImage: {
        __typename: 'Image',
        name: 'E-commerce order preparation in a modern warehouse',
        url: '/desktop.jpg',
    },
    mobileMainImage: {
        __typename: 'Image',
        name: 'Warehouse worker packing an order',
        url: '/mobile.jpg',
    },
} satisfies TypeSliderItemFragment;

describe('Banner', () => {
    test('shows the promotion copy and call to action once', () => {
        render(<Banner banner={banner} isFirst />);

        expect(screen.getByText(banner.name)).toBeVisible();
        expect(screen.getByText(banner.description)).toBeVisible();
        expect(screen.getByText('Show more')).toBeVisible();
    });

    test.each([
        ['#000000', 0, 'bg-background-dark/65'],
        ['#ffffff', 0, 'bg-background-default/85'],
        ['#000000', 0.4, 'bg-background-dark/65'],
        ['#000000', 0.8, null],
        ['#000000', 1, null],
    ] as const)('protects the copy for %s at opacity %s', (rgbBackgroundColor, opacity, backdrop) => {
        render(<Banner banner={{ ...banner, rgbBackgroundColor, opacity }} isFirst />);

        const copy = screen.getByText(banner.description).parentElement;
        if (backdrop) {
            expect(copy).toHaveClass(backdrop);
        } else {
            expect(copy).not.toHaveClass('bg-background-dark/65');
        }
    });

    test.each([
        ['#000000', 1, 'bg-button-inverted-bg-default'],
        ['#ffffff', 1, 'bg-button-primary-bg-default'],
        ['#000000', 0, 'bg-button-primary-bg-default'],
        // white text passes at rest (4.54:1) but not on the lighter fill of a hovered or pressed outline button
        ['#767676', 1, 'bg-button-primary-bg-default'],
        ['#555555', 1, 'bg-button-inverted-bg-default'],
        ['#222222', 1, 'bg-button-inverted-bg-default'],
        // the solid primary button would blend into a banner of the same or a similar color
        ['#006cd6', 1, 'bg-button-outline-bg-default'],
        ['#006cd6', 0.5, 'bg-button-outline-bg-default'],
        ['#3b82f6', 1, 'bg-button-outline-bg-default'],
        // the photo covers the banner color
        ['#006cd6', 0, 'bg-button-primary-bg-default'],
    ] as const)(
        'shows the call to action for %s at opacity %s as %s',
        (rgbBackgroundColor, opacity, buttonClassName) => {
            render(<Banner banner={{ ...banner, rgbBackgroundColor, opacity }} isFirst />);

            expect(screen.getByText('Show more').parentElement).toHaveClass(buttonClassName);
        },
    );

    test('shows a custom call to action even without a description', () => {
        render(<Banner banner={{ ...banner, description: null, buttonText: 'Shop the collection' }} isFirst />);

        expect(screen.getByText('Shop the collection')).toBeVisible();
        expect(screen.queryByText('Show more')).not.toBeInTheDocument();
    });

    test('keeps banners without a description image-only', () => {
        render(<Banner banner={{ ...banner, description: '' }} isFirst />);

        expect(screen.getByRole('img')).toBeVisible();
        expect(screen.queryByText(banner.name)).not.toBeInTheDocument();
        expect(screen.queryByText('Show more')).not.toBeInTheDocument();
    });

    test('uses the ALT of the displayed image and updates it after resizing', async () => {
        window.innerWidth = 1024;
        render(<Banner banner={banner} isFirst={false} />);

        const image = screen.getByRole('img', { name: banner.webMainImage.name });

        window.innerWidth = 768;
        fireEvent(window, new Event('resize'));

        await waitFor(() => expect(image).toHaveAttribute('alt', banner.mobileMainImage.name));

        window.innerWidth = 769;
        fireEvent(window, new Event('resize'));

        await waitFor(() => expect(image).toHaveAttribute('alt', banner.webMainImage.name));
    });

    test('uses the banner name when the selected variant has no ALT', () => {
        window.innerWidth = 1024;
        render(
            <Banner banner={{ ...banner, webMainImage: { ...banner.webMainImage, name: '   ' } }} isFirst={false} />,
        );

        expect(screen.getByRole('img')).toHaveAttribute('alt', banner.name);
    });
});

describe('BannersSlider', () => {
    test('suppresses the click following a mouse drag but allows a new click', () => {
        vi.stubGlobal('matchMedia', () => ({ matches: true }));
        try {
            const secondBanner = { ...banner, uuid: 'second', link: 'https://example.com/second' };
            render(
                <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
                    <BannersSlider sliderItems={[banner, secondBanner]} />
                </DomainConfigProvider>,
            );

            const firstLink = screen.getByRole('link');
            expect(firstLink).toHaveAttribute('href', banner.link);
            fireEvent.mouseDown(firstLink, { clientX: 200 });
            fireEvent.mouseMove(firstLink, { clientX: 40 });
            fireEvent.mouseUp(firstLink, { clientX: 40 });
            expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
            expect(fireEvent.click(firstLink, { detail: 1 })).toBe(false);

            const secondLink = screen.getByRole('link');
            fireEvent.mouseDown(secondLink, { clientX: 40 });
            fireEvent.mouseUp(secondLink, { clientX: 40 });
            expect(fireEvent.click(secondLink, { detail: 1 })).toBe(true);

            fireEvent.mouseDown(secondLink, { clientX: 200 });
            fireEvent.mouseMove(secondLink, { clientX: 40 });
            fireEvent.mouseUp(secondLink, { clientX: 40 });
            expect(screen.getByRole('link')).toBe(firstLink);
        } finally {
            vi.unstubAllGlobals();
        }
    });

    test.each(['touchEnd', 'touchCancel'] as const)('pauses rotation during touch and resumes after %s', (endTouch) => {
        vi.useFakeTimers();
        vi.stubGlobal('matchMedia', () => ({ matches: true }));
        try {
            const secondBanner = { ...banner, uuid: 'second', link: '/second' };
            render(
                <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
                    <BannersSlider sliderItems={[banner, secondBanner]} />
                </DomainConfigProvider>,
            );

            const link = screen.getByRole('link');
            expect(link).toHaveAttribute('href', banner.link);
            act(() => vi.advanceTimersByTime(4900));
            fireEvent.touchStart(link, { touches: [{ target: link, clientX: 10, clientY: 10 }] });
            act(() => vi.advanceTimersByTime(200));
            expect(screen.getByRole('link')).toBe(link);

            fireEvent[endTouch](link, { touches: [] });
            act(() => vi.advanceTimersByTime(4999));
            expect(screen.getByRole('link')).toBe(link);
            act(() => vi.advanceTimersByTime(1));
            expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
        } finally {
            vi.unstubAllGlobals();
            vi.useRealTimers();
        }
    });

    test('shows the last selection immediately when a slide animation is interrupted', () => {
        vi.stubGlobal('matchMedia', () => ({ matches: false }));
        try {
            const banners = [
                banner,
                { ...banner, uuid: 'second', link: '/second' },
                { ...banner, uuid: 'third', link: '/third' },
            ];
            render(
                <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
                    <BannersSlider sliderItems={banners} />
                </DomainConfigProvider>,
            );

            const track = screen.getByRole('link').parentElement!;
            Object.defineProperty(track, 'clientWidth', { value: 500 });
            const animation = { playState: 'running', cancel: vi.fn() };
            const animate = vi.fn().mockReturnValue(animation);
            for (const link of Array.from(track.children)) {
                link.firstElementChild!.animate = animate;
            }
            const [firstDot, secondDot, thirdDot] = screen.getAllByRole('button');
            expect(firstDot).toHaveAttribute('aria-current', 'true');
            fireEvent.click(thirdDot, { detail: 1 });
            expect(track.scrollLeft).toBe(1000);
            expect(animate).toHaveBeenCalledTimes(2);
            fireEvent.click(secondDot, { detail: 1 });
            expect(track.scrollLeft).toBe(500);
            expect(animation.cancel).toHaveBeenCalled();
            expect(animate).toHaveBeenCalledTimes(2);
            expect(screen.getByRole('link')).toHaveAttribute('href', '/second');
        } finally {
            vi.unstubAllGlobals();
        }
    });

    test('updates the active banner and navigation after a native horizontal scroll', () => {
        render(
            <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
                <BannersSlider sliderItems={[banner, { ...banner, uuid: 'second', link: '/second' }]} />
            </DomainConfigProvider>,
        );

        const firstLink = screen.getByRole('link');
        const track = firstLink.parentElement!;
        const [firstDot, secondDot] = screen.getAllByRole('button');
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        expect(firstLink).toHaveAttribute('href', banner.link);
        Object.defineProperty(track, 'clientWidth', { value: 500 });
        track.scrollLeft = 500;
        fireEvent.scroll(track);

        expect(secondDot).toHaveAttribute('aria-current', 'true');
        expect(firstLink).toHaveAttribute('tabindex', '-1');
        expect(screen.getByRole('link')).toHaveAttribute('href', '/second');
    });

    test('keeps links with their banners and pauses rotation while navigating the slider', () => {
        vi.useFakeTimers();
        vi.stubGlobal('matchMedia', () => ({ matches: true }));
        try {
            const secondBanner = { ...banner, uuid: 'second', name: 'Documentation', link: '/docs' };
            render(
                <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
                    <BannersSlider sliderItems={[banner, secondBanner]} />
                    <button type="button">Outside slider</button>
                </DomainConfigProvider>,
            );

            const firstLink = screen.getByRole('link');
            const [firstDot, secondDot, outside] = screen.getAllByRole('button');
            expect(firstLink).toHaveAttribute('href', banner.link);
            expect(firstDot).toHaveAttribute('aria-current', 'true');
            act(() => firstLink.focus());
            act(() => secondDot.focus());
            act(() => vi.advanceTimersByTime(5500));
            expect(secondDot).toHaveFocus();
            expect(firstDot).toHaveAttribute('aria-current', 'true');

            fireEvent.click(secondDot, { detail: 1 });
            expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
            expect(firstLink).toBeInTheDocument();
            expect(firstLink).toHaveAttribute('href', banner.link);

            expect(secondDot).toHaveFocus();
            fireEvent.click(firstDot, { detail: 0 });
            expect(firstLink).toHaveFocus();
            act(() => firstDot.focus());
            fireEvent.click(firstDot, { detail: 0 });
            expect(firstLink).toHaveFocus();

            fireEvent.pointerEnter(firstLink, { pointerType: 'mouse' });
            act(() => outside.focus());
            act(() => vi.advanceTimersByTime(5500));
            expect(firstDot).toHaveAttribute('aria-current', 'true');
            fireEvent.pointerLeave(firstLink, { pointerType: 'mouse' });
            act(() => vi.advanceTimersByTime(4999));
            expect(firstDot).toHaveAttribute('aria-current', 'true');
            act(() => vi.advanceTimersByTime(1));
            expect(secondDot).toHaveAttribute('aria-current', 'true');
        } finally {
            vi.unstubAllGlobals();
            vi.useRealTimers();
        }
    });
});

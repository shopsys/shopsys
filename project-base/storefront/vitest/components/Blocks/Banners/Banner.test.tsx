import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Banner } from 'components/Blocks/Banners/Banner';
import { BannersSlider } from 'components/Blocks/Banners/BannersSlider';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import type { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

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
        ['#000000', 0, 'bg-black/65'],
        ['#ffffff', 0, 'bg-white/85'],
        ['#000000', 0.4, 'bg-black/65'],
        ['#000000', 0.8, null],
        ['#000000', 1, null],
    ] as const)('protects the copy for %s at opacity %s', (rgbBackgroundColor, opacity, backdrop) => {
        render(<Banner banner={{ ...banner, rgbBackgroundColor, opacity }} isFirst />);

        const copy = screen.getByText(banner.description).parentElement;
        if (backdrop) {
            expect(copy).toHaveClass(backdrop);
        } else {
            expect(copy).not.toHaveClass('bg-black/65');
        }
    });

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

const secondBanner = { ...banner, uuid: 'second', name: 'Documentation', link: '/docs' };

const getSlider = (sliderItems: TypeSliderItemFragment[]) => (
    <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
        <BannersSlider sliderItems={sliderItems} />
    </DomainConfigProvider>
);

const renderSlider = (sliderItems: TypeSliderItemFragment[]) => render(getSlider(sliderItems));

const stubReducedMotion = (prefersReducedMotion: boolean) => {
    const listeners = new Set<() => void>();
    const mediaQueryList = {
        matches: prefersReducedMotion,
        addEventListener: (_type: 'change', listener: () => void) => listeners.add(listener),
        removeEventListener: (_type: 'change', listener: () => void) => listeners.delete(listener),
    };
    vi.stubGlobal('matchMedia', () => mediaQueryList);

    const changeReducedMotion = (matches: boolean) =>
        act(() => {
            mediaQueryList.matches = matches;
            listeners.forEach((listener) => listener());
        });

    return changeReducedMotion;
};

const resizeObserverCallbacks = new Set<() => void>();
const getTrack = () => screen.getByRole('link').parentElement!;

const setTrackWidth = (width: number) =>
    Object.defineProperty(getTrack(), 'clientWidth', { value: width, configurable: true });

const reportResize = () => act(() => resizeObserverCallbacks.forEach((callback) => callback()));

const scrollToNextBanner = () => {
    setTrackWidth(500);
    reportResize();
    getTrack().scrollLeft = 500;
    fireEvent.scroll(getTrack());
};

const clickNextBannerName = () =>
    fireEvent.click(screen.getByRole('button', { name: /^Go to slide/, current: false }), { detail: 1 });

const swipeToNextBanner = () => {
    const link = screen.getByRole('link');
    fireEvent.touchStart(link, { touches: [{ target: link, clientX: 200, clientY: 10 }] });
    fireEvent.touchMove(link, { touches: [{ target: link, clientX: 40, clientY: 10 }] });
    fireEvent.touchEnd(link, { touches: [] });
};

describe('BannersSlider', () => {
    beforeEach(() => {
        stubReducedMotion(false);
        vi.stubGlobal(
            'ResizeObserver',
            class ResizeObserver {
                constructor(private readonly callback: () => void) {}
                disconnect() {
                    resizeObserverCallbacks.delete(this.callback);
                }
                observe() {
                    resizeObserverCallbacks.add(this.callback);
                    this.callback();
                }
            },
        );
        Element.prototype.animate = vi.fn(() => ({ playState: 'finished', cancel: vi.fn() }) as unknown as Animation);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
        delete (Element.prototype as Partial<Element>).animate;
    });

    test('suppresses the click following a mouse drag but allows a new click', () => {
        renderSlider([banner, secondBanner]);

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
    });

    test.each(['touchEnd', 'touchCancel'] as const)('pauses rotation during touch and resumes after %s', (endTouch) => {
        vi.useFakeTimers();
        renderSlider([banner, secondBanner]);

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
    });

    test('shows the last selection immediately when a slide animation is interrupted', () => {
        renderSlider([banner, secondBanner, { ...banner, uuid: 'third', link: '/third' }]);

        const track = screen.getByRole('link').parentElement!;
        Object.defineProperty(track, 'clientWidth', { value: 500 });
        const animation = { playState: 'running', cancel: vi.fn() };
        const animate = vi.fn().mockReturnValue(animation);
        for (const link of Array.from(track.children)) {
            link.firstElementChild!.animate = animate;
        }
        const [firstDot, secondDot, thirdDot] = screen.getAllByRole('button', { name: /^Go to slide/ });
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        fireEvent.click(thirdDot, { detail: 1 });
        expect(track.scrollLeft).toBe(1000);
        expect(animate).toHaveBeenCalledTimes(2);
        fireEvent.click(secondDot, { detail: 1 });
        expect(track.scrollLeft).toBe(500);
        expect(animation.cancel).toHaveBeenCalled();
        expect(animate).toHaveBeenCalledTimes(2);
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
    });

    test('updates the active banner and navigation after a native horizontal scroll', () => {
        renderSlider([banner, secondBanner]);

        const firstLink = screen.getByRole('link');
        const [firstDot, secondDot] = screen.getAllByRole('button', { name: /^Go to slide/ });
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        expect(firstLink).toHaveAttribute('href', banner.link);
        scrollToNextBanner();

        expect(secondDot).toHaveAttribute('aria-current', 'true');
        expect(firstLink).toHaveAttribute('tabindex', '-1');
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
    });

    test('moves to the neighbouring banner in both directions, including around the ends', () => {
        renderSlider([banner, secondBanner, { ...banner, uuid: 'third', link: '/third' }]);

        const previousButton = screen.getByRole('button', { name: 'Previous banner' });
        const nextButton = screen.getByRole('button', { name: 'Next banner' });
        fireEvent.click(previousButton, { detail: 1 });
        expect(screen.getByRole('link')).toHaveAttribute('href', '/third');

        fireEvent.click(nextButton, { detail: 1 });
        expect(screen.getByRole('link')).toHaveAttribute('href', banner.link);

        act(() => nextButton.focus());
        fireEvent.click(nextButton, { detail: 0 });
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
        expect(nextButton).toHaveFocus();
    });

    test('announces the active banner only while the banners do not rotate on their own', () => {
        renderSlider([banner, secondBanner]);

        const announcement = screen.getByText('{{ slideName }}, slide {{ current }} of {{ total }}');
        expect(announcement).toHaveAttribute('aria-live', 'off');

        act(() => screen.getByRole('button', { name: 'Next banner' }).focus());
        expect(announcement).toHaveAttribute('aria-live', 'polite');
    });

    test('keeps the active or keyboard-focused name in the middle of the scrollable names', () => {
        renderSlider([banner, secondBanner]);

        const secondName = screen.getByRole('button', { name: /^Go to slide/, current: false });
        const nameList = secondName.parentElement!;
        Object.defineProperty(nameList, 'clientWidth', { value: 500 });
        Object.defineProperty(secondName, 'clientWidth', { value: 100 });
        Object.defineProperty(secondName, 'offsetLeft', { value: 900 });
        fireEvent.click(screen.getByRole('button', { name: 'Next banner' }), { detail: 1 });

        expect(secondName).toHaveAttribute('aria-current', 'true');
        expect(nameList.scrollLeft).toBe(700);

        const firstName = nameList.firstElementChild as HTMLElement;
        Object.defineProperty(firstName, 'clientWidth', { value: 100 });
        Object.defineProperty(firstName, 'offsetLeft', { value: 300 });
        act(() => firstName.focus());
        expect(nameList.scrollLeft).toBe(100);
    });

    test('keeps links with their banners and pauses rotation while navigating the slider', () => {
        vi.useFakeTimers();
        render(
            <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
                <BannersSlider sliderItems={[banner, secondBanner]} />
                <button type="button">Outside slider</button>
            </DomainConfigProvider>,
        );

        const firstLink = screen.getByRole('link');
        const [firstDot, secondDot] = screen.getAllByRole('button', { name: /^Go to slide/ });
        const outside = screen.getByRole('button', { name: 'Outside slider' });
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

        fireEvent.click(screen.getByRole('button', { name: 'Start banner rotation' }), { detail: 1 });
        act(() => secondDot.focus());
        fireEvent.pointerOver(firstLink, { pointerType: 'mouse' });
        act(() => outside.focus());
        act(() => vi.advanceTimersByTime(5500));
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        fireEvent.pointerLeave(firstLink, { pointerType: 'mouse' });
        act(() => vi.advanceTimersByTime(4999));
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        act(() => vi.advanceTimersByTime(1));
        expect(secondDot).toHaveAttribute('aria-current', 'true');
    });

    test('pauses rotation until the customer starts it again and starts it even while the button is focused and hovered', () => {
        vi.useFakeTimers();
        renderSlider([banner, secondBanner]);

        const firstLink = screen.getByRole('link');
        const [firstDot, secondDot] = screen.getAllByRole('button', { name: /^Go to slide/ });
        const rotationButton = screen.getByRole('button', { name: 'Pause banner rotation' });
        expect(screen.getAllByRole('button')[0]).toBe(rotationButton);
        act(() => rotationButton.focus());
        fireEvent.pointerOver(rotationButton, { pointerType: 'mouse' });
        act(() => vi.advanceTimersByTime(15000));
        expect(firstDot).toHaveAttribute('aria-current', 'true');

        fireEvent.click(rotationButton, { detail: 1 });
        expect(rotationButton).toHaveAccessibleName('Start banner rotation');
        act(() => rotationButton.blur());
        fireEvent.pointerLeave(rotationButton, { pointerType: 'mouse' });
        act(() => vi.advanceTimersByTime(15000));
        expect(firstDot).toHaveAttribute('aria-current', 'true');

        act(() => rotationButton.focus());
        fireEvent.pointerOver(rotationButton, { pointerType: 'mouse' });
        fireEvent.click(rotationButton, { detail: 1 });
        expect(rotationButton).toHaveAccessibleName('Pause banner rotation');
        expect(rotationButton).toHaveFocus();
        act(() => vi.advanceTimersByTime(5000));
        expect(secondDot).toHaveAttribute('aria-current', 'true');

        fireEvent.pointerOver(firstLink, { pointerType: 'mouse' });
        act(() => vi.advanceTimersByTime(15000));
        expect(secondDot).toHaveAttribute('aria-current', 'true');
    });

    test.each([
        ['a banner name', clickNextBannerName],
        ['the next banner button', () => fireEvent.click(screen.getByRole('button', { name: 'Next banner' }))],
        ['a swipe', swipeToNextBanner],
        ['a touchpad or arrow key scroll', scrollToNextBanner],
    ])('stays on the banner chosen by %s until the rotation is started again', (_control, chooseSecondBanner) => {
        vi.useFakeTimers();
        renderSlider([banner, secondBanner]);

        // The chosen control does not get focus here, the same as in Safari.
        chooseSecondBanner();
        act(() => vi.advanceTimersByTime(15000));
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);

        fireEvent.click(screen.getByRole('button', { name: 'Start banner rotation' }), { detail: 1 });
        act(() => vi.advanceTimersByTime(5000));
        expect(screen.getByRole('link')).toHaveAttribute('href', banner.link);
    });

    test('keeps rotating after the scroll events caused by the rotation itself and by a resize', () => {
        vi.useFakeTimers();
        renderSlider([banner, secondBanner, { ...banner, uuid: 'third', link: '/third' }]);
        const track = getTrack();
        setTrackWidth(500);
        reportResize();

        // Inside one act(), the scroll event comes before React renders the banner chosen by the rotation.
        act(() => {
            vi.advanceTimersByTime(5000);
            fireEvent.scroll(track);
        });
        expect(track.scrollLeft).toBe(500);
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
        expect(screen.getByRole('button', { name: 'Pause banner rotation' })).toBeVisible();

        // Safari snaps to another banner after a resize and fires the scroll event before the resize is observed.
        setTrackWidth(250);
        fireEvent.scroll(track);
        reportResize();
        fireEvent.scroll(track);
        expect(track.scrollLeft).toBe(250);
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);

        act(() => vi.advanceTimersByTime(5000));
        expect(screen.getByRole('link')).toHaveAttribute('href', '/third');
    });

    test('takes over the banner scrolled to before hydration and keeps rotating', () => {
        const slider = getSlider([banner, secondBanner]);
        const container = document.body.appendChild(document.createElement('div'));
        container.innerHTML = renderToString(slider);
        const track = getTrack();
        setTrackWidth(500);
        track.scrollLeft = 500;

        render(slider, { container, hydrate: true });

        expect(track).toBeInTheDocument();
        expect(track.scrollLeft).toBe(500);
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
        expect(screen.getByRole('button', { name: 'Pause banner rotation' })).toBeVisible();
    });

    test('pauses on the same banner even when the mouse slips to the side while pressing the button', () => {
        renderSlider([banner, secondBanner]);

        const rotationButton = screen.getByRole('button', { name: 'Pause banner rotation' });
        fireEvent.mouseDown(rotationButton, { clientX: 200 });
        fireEvent.mouseMove(rotationButton, { clientX: 180 });
        fireEvent.mouseUp(rotationButton, { clientX: 180 });
        fireEvent.click(rotationButton, { detail: 1 });

        expect(rotationButton).toHaveAccessibleName('Start banner rotation');
        expect(screen.getByRole('link')).toHaveAttribute('href', banner.link);
    });

    test('does not rotate with reduced motion, keeps manual navigation and follows a runtime system change', () => {
        vi.useFakeTimers();
        const changeReducedMotion = stubReducedMotion(true);
        renderSlider([banner, secondBanner]);

        const [firstDot, secondDot] = screen.getAllByRole('button', { name: /^Go to slide/ });
        act(() => vi.advanceTimersByTime(15000));
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        expect(screen.getByRole('button', { name: 'Start banner rotation' })).toBeVisible();

        changeReducedMotion(false);
        expect(screen.getByRole('button', { name: 'Pause banner rotation' })).toBeVisible();
        act(() => vi.advanceTimersByTime(5000));
        expect(secondDot).toHaveAttribute('aria-current', 'true');

        changeReducedMotion(true);
        act(() => vi.advanceTimersByTime(15000));
        expect(secondDot).toHaveAttribute('aria-current', 'true');

        vi.mocked(Element.prototype.animate).mockClear();
        fireEvent.click(firstDot, { detail: 1 });
        expect(firstDot).toHaveAttribute('aria-current', 'true');
        expect(Element.prototype.animate).not.toHaveBeenCalled();
    });

    test('lets a reduced-motion customer start the rotation explicitly', () => {
        vi.useFakeTimers();
        stubReducedMotion(true);
        renderSlider([banner, secondBanner]);

        fireEvent.click(screen.getByRole('button', { name: 'Start banner rotation' }), { detail: 1 });
        act(() => vi.advanceTimersByTime(5000));
        expect(screen.getByRole('link')).toHaveAttribute('href', secondBanner.link);
    });

    test('shows no rotation button for a single banner', () => {
        renderSlider([banner]);

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});

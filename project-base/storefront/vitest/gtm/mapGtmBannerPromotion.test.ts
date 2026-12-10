import { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { mapGtmBannerPromotion } from 'gtm/mappers/mapGtmBannerPromotion';
import { describe, expect, test } from 'vitest';

const banner = {
    __typename: 'SliderItem',
    uuid: '8e6a3287-e691-457a-baf4-6ca6a67e10ac',
    name: 'Christmas sale',
    link: '/christmas-sale/',
    routeName: null,
    description: null,
    buttonText: null,
    rgbBackgroundColor: '#ffffff',
    opacity: 1,
    webMainImage: { __typename: 'Image', name: 'Desktop banner', url: '/desktop.jpg' },
    mobileMainImage: { __typename: 'Image', name: 'Mobile banner', url: '/mobile.jpg' },
} satisfies TypeSliderItemFragment;

describe('mapGtmBannerPromotion', () => {
    test('identifies the banner by its UUID', () => {
        expect(mapGtmBannerPromotion(banner)).toMatchObject({ creativeSlot: banner.uuid });
    });

    test('uses the banner name as the creative name', () => {
        expect(mapGtmBannerPromotion(banner)).toMatchObject({ creativeName: 'Christmas sale' });
    });
});

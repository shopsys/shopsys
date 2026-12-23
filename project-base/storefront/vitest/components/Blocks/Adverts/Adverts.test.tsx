import { fireEvent, render, screen } from '@testing-library/react';
import { Adverts } from 'components/Blocks/Adverts/Adverts';
import { AdvertSeedProvider } from 'components/providers/AdvertSeedProvider';
import { useGtmPromotionListViewEvent } from 'gtm/utils/pageReadyEvents/useGtmPromotionListViewEvent';
import { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test, vi } from 'vitest';

const { onGtmPromotionClickEventHandlerMock } = vi.hoisted(() => ({
    onGtmPromotionClickEventHandlerMock: vi.fn(),
}));

vi.mock('components/Layout/Webline/Webline', () => ({
    Webline: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('graphql/requests/adverts/queries/AdvertsQuery.generated', () => ({
    useAdvertsQuery: () => [
        {
            data: {
                adverts: [
                    {
                        __typename: 'AdvertCode',
                        uuid: '8e6a3287-e691-457a-baf4-6ca6a67e10ac',
                        name: 'Summer promotion',
                        positionName: 'footer',
                        type: 'code',
                        categories: [],
                        code: '<a href="/summer-sale/">Summer sale</a>',
                    },
                    ...['First list advert', 'Second list advert'].map((name) => ({
                        __typename: 'AdvertCode',
                        uuid: name,
                        name,
                        positionName: 'productListSecondRow',
                        type: 'code',
                        categories: [],
                        code: `<p>${name}</p>`,
                    })),
                ],
            },
        },
    ],
}));

vi.mock('gtm/handlers/onGtmPromotionClickEventHandler', () => ({
    onGtmPromotionClickEventHandler: onGtmPromotionClickEventHandlerMock,
}));

vi.mock('gtm/utils/pageReadyEvents/useGtmPromotionListViewEvent', () => ({
    useGtmPromotionListViewEvent: vi.fn(),
}));

describe('Adverts', () => {
    test('identifies the advert by UUID in impressions and clicks on a link rendered by AdvertCode', () => {
        render(<Adverts positionName="footer" />);

        const link = screen.getByRole('link', { name: 'Summer sale' });
        link.addEventListener('click', (event) => event.preventDefault());
        fireEvent.click(link);

        expect(useGtmPromotionListViewEvent).toHaveBeenCalledWith([
            {
                promotionId: '8e6a3287-e691-457a-baf4-6ca6a67e10ac',
                promotionName: 'footer',
                creativeName: 'Summer promotion',
                creativeSlot: undefined,
            },
        ]);
        expect(onGtmPromotionClickEventHandlerMock).toHaveBeenCalledWith(
            {
                promotionId: '8e6a3287-e691-457a-baf4-6ca6a67e10ac',
                promotionName: 'footer',
                creativeName: 'Summer promotion',
                creativeSlot: undefined,
            },
            '/summer-sale/',
        );
    });

    test.each([
        [0.1, 'First list advert'],
        [0.9, 'Second list advert'],
    ])('renders the same single advert on the server and in the browser for the seed %s', (advertSeed, advertName) => {
        const advert = (
            <AdvertSeedProvider advertSeed={advertSeed}>
                <Adverts isSingle positionName="productListSecondRow" />
            </AdvertSeedProvider>
        );
        const { container } = render(advert);

        expect(container).toHaveTextContent(new RegExp(`^${advertName}$`));
        expect(renderToString(advert)).toBe(container.innerHTML);
    });
});

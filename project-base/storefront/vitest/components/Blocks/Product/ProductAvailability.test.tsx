import { render, screen } from '@testing-library/react';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { TypeAvailabilityFragment } from 'graphql/requests/availabilities/fragments/AvailabilityFragment.generated';
import { TypeAvailabilityStatusEnum } from 'graphql/types';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: { count?: number }) =>
            key
                .replace('{{ count }}', String(options?.count))
                .replace('stores', options?.count === 1 ? 'store' : 'stores'),
    }),
}));

const inStockAvailability = {
    name: 'In stock',
    status: TypeAvailabilityStatusEnum.InStock,
} as TypeAvailabilityFragment;

describe('ProductAvailability', () => {
    test.each(['default', 'inline'] as const)(
        'shows shipping readiness and store count in %s display',
        (displayMode) => {
            render(
                <ProductAvailability
                    availability={inStockAvailability}
                    availableStoresCount={1}
                    displayMode={displayMode}
                    isInquiryType={false}
                />,
            );

            expect(screen.getByText('In stock')).toBeInTheDocument();
            expect(screen.getByText('Ready to ship · 1 store')).toBeInTheDocument();
        },
    );

    test.each(['default', 'inline'] as const)(
        'does not show shipping readiness out of stock in %s display',
        (displayMode) => {
            render(
                <ProductAvailability
                    availability={{
                        name: 'Out of stock',
                        status: TypeAvailabilityStatusEnum.OutOfStock,
                    }}
                    availableStoresCount={null}
                    displayMode={displayMode}
                    isInquiryType={false}
                />,
            );

            expect(screen.getByText('Out of stock')).toBeInTheDocument();
            expect(screen.queryByText(/Ready to ship/)).not.toBeInTheDocument();
        },
    );

    test('does not promise shipping readiness when store availability is unknown', () => {
        render(
            <ProductAvailability
                availability={inStockAvailability}
                availableStoresCount={null}
                isInquiryType={false}
            />,
        );

        expect(screen.getByText('In stock')).toBeInTheDocument();
        expect(screen.queryByText(/Ready to ship/)).not.toBeInTheDocument();
    });

    test('promises pickup readiness instead of shipping for a personal pickup only product available in stores', () => {
        render(
            <ProductAvailability
                availability={inStockAvailability}
                availableStoresCount={2}
                isInquiryType={false}
                isPersonalPickupOnly={true}
            />,
        );

        expect(screen.getByText('Ready for pickup · 2 stores')).toBeInTheDocument();
        expect(screen.queryByText(/Ready to ship/)).not.toBeInTheDocument();
    });

    test('promises nothing for a personal pickup only product stocked outside the stores', () => {
        render(
            <ProductAvailability
                availability={inStockAvailability}
                availableStoresCount={0}
                isInquiryType={false}
                isPersonalPickupOnly={true}
            />,
        );

        expect(screen.getByText('In stock')).toBeInTheDocument();
        expect(screen.queryByText(/Ready/)).not.toBeInTheDocument();
    });

    test('keeps store availability details in the compact display', () => {
        render(
            <ProductAvailability
                availability={inStockAvailability}
                availableStoresCount={3}
                displayMode="compact"
                isInquiryType={false}
            />,
        );

        expect(screen.getByText('In stock, Ready to ship · 3 stores')).toBeInTheDocument();
    });
});

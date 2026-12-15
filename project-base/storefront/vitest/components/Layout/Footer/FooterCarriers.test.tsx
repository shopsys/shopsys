import { screen } from '@testing-library/react';
import { FooterCarriers } from 'components/Layout/Footer/FooterCarriers';
import { describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider } from 'vitest/helpers/renderWithTooltipProvider';

const transportImage = vi.hoisted(() => ({ name: 'dpd-logo' as string | null }));

vi.mock('graphql/requests/transports/queries/TransportsImage.generated', () => ({
    useTransportsImage: () => [
        {
            data: {
                transports: [{ name: 'DPD', mainImage: { name: transportImage.name, url: '/dpd.png' } }],
            },
            fetching: false,
        },
    ],
}));

describe('FooterCarriers', () => {
    test.each<[string | null, string]>([
        ['dpd-logo', 'dpd-logo'],
        [null, 'DPD'],
        ['', 'DPD'],
        ['   ', 'DPD'],
    ])('uses the image ALT %j or falls back to the transport name', (name, expected) => {
        transportImage.name = name;

        renderWithTooltipProvider(<FooterCarriers />);

        expect(screen.getByRole('img', { name: expected })).toBeInTheDocument();
    });
});

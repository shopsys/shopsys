import { screen } from '@testing-library/react';
import { FooterExtras } from 'components/Layout/Footer/FooterExtras';
import { TypeSocialNetworkTypeEnum } from 'graphql/types';
import { describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider } from 'vitest/helpers/renderWithTooltipProvider';

const transportImage = vi.hoisted(() => ({ name: 'dpd-logo' as string | null }));
const socialNetworks = vi.hoisted(() => ({
    links: [] as { type: TypeSocialNetworkTypeEnum; name: string; url: string }[],
}));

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

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: { settings: { socialNetworkLinks: socialNetworks.links } } }],
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: { socialNetwork?: string }) =>
            key.replace('{{ socialNetwork }}', options?.socialNetwork ?? ''),
    }),
}));

describe('FooterExtras', () => {
    test.each<[string | null, string]>([
        ['dpd-logo', 'dpd-logo'],
        [null, 'DPD'],
        ['', 'DPD'],
        ['   ', 'DPD'],
    ])('uses the image ALT %j or falls back to the transport name', (name, expected) => {
        transportImage.name = name;

        renderWithTooltipProvider(<FooterExtras />);

        expect(screen.getByRole('img', { name: expected })).toBeInTheDocument();
    });

    test('renders social links in the order returned by the API', () => {
        socialNetworks.links = [
            { type: TypeSocialNetworkTypeEnum.Linkedin, name: 'LinkedIn', url: 'https://example.com/linkedin' },
            { type: TypeSocialNetworkTypeEnum.Custom, name: 'our blog', url: 'https://example.com/blog' },
            { type: TypeSocialNetworkTypeEnum.Facebook, name: 'Facebook', url: 'https://example.com/facebook' },
        ];

        renderWithTooltipProvider(<FooterExtras />);

        const socialLinks = screen.getAllByRole('link');

        expect(socialLinks.map((link) => link.getAttribute('href'))).toEqual([
            'https://example.com/linkedin',
            'https://example.com/blog',
            'https://example.com/facebook',
        ]);
        expect(socialLinks[0]).toHaveAccessibleName('Go to LinkedIn');
        expect(socialLinks[1]).toHaveAccessibleName('Go to our blog');
        expect(socialLinks[2]).toHaveAccessibleName('Go to Facebook');
    });

    test('does not render the social links without any configured link', () => {
        socialNetworks.links = [];

        renderWithTooltipProvider(<FooterExtras />);

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
});

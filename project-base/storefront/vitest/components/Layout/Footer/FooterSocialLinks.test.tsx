import { screen } from '@testing-library/react';
import { FooterSocialLinks } from 'components/Layout/Footer/FooterSocialLinks';
import { describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider } from 'vitest/helpers/renderWithTooltipProvider';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

describe('FooterSocialLinks', () => {
    test('uses distinct demo destinations for social links', () => {
        renderWithTooltipProvider(<FooterSocialLinks />);

        const instagramLink = screen.getByRole('link', { name: 'Go to Instagram (Open in new tab)' });
        const facebookLink = screen.getByRole('link', { name: 'Go to Facebook (Open in new tab)' });
        const youtubeLink = screen.getByRole('link', { name: 'Go to Youtube (Open in new tab)' });
        const destinations = [instagramLink, facebookLink, youtubeLink].map((link) => link.getAttribute('href'));

        expect(instagramLink).toHaveAttribute('href', 'https://example.com/demo-shop/instagram');
        expect(facebookLink).toHaveAttribute('href', 'https://example.com/demo-shop/facebook');
        expect(youtubeLink).toHaveAttribute('href', 'https://example.com/demo-shop/youtube');
        expect(new Set(destinations).size).toBe(3);
    });
});

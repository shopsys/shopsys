import { render, screen } from '@testing-library/react';
import { FooterNewsletterBand } from 'components/Layout/Footer/FooterNewsletterBand';
import type { AnchorHTMLAttributes, ReactElement } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const { settingsState } = vi.hoisted(() => ({
    settingsState: {
        privacyPolicyArticleUrl: undefined as string | undefined,
    },
}));

vi.mock('components/Basic/Link/Link', () => ({
    Link: ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>,
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [
        {
            data: {
                settings: {
                    privacyPolicyArticleUrl: settingsState.privacyPolicyArticleUrl,
                },
            },
        },
    ],
}));

vi.mock('next-translate/Trans', async () => {
    const { cloneElement } = await import('react');

    return {
        default: ({ components }: { components?: { lnk1: ReactElement } }) =>
            components ? cloneElement(components.lnk1, {}, 'Personal data processing') : null,
    };
});

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

describe('FooterNewsletterBand', () => {
    beforeEach(() => {
        settingsState.privacyPolicyArticleUrl = undefined;
    });

    test('renders unavailable privacy policy in the consent as ordinary text', () => {
        render(<FooterNewsletterBand />);

        const agreementText = screen.getByText('Personal data processing');
        expect(agreementText).not.toHaveAttribute('href');
    });

    test('renders an available privacy policy in the consent as a link named by its text', () => {
        settingsState.privacyPolicyArticleUrl = '/privacy-policy';

        render(<FooterNewsletterBand />);

        const agreementLink = screen.getByRole('link', { name: 'Personal data processing' });
        expect(agreementLink).toHaveAttribute('href', '/privacy-policy');
    });
});

import { render, screen, within } from '@testing-library/react';
import { PrivacyPolicyAgreement } from 'components/Forms/Checkbox/PrivacyPolicyAgreement';
import { useRegistrationAfterOrderFormMeta } from 'components/Pages/OrderConfirmation/registrationAfterOrderFormMeta';
import { useRegistrationFormMeta } from 'components/Pages/Registration/registrationFormMeta';
import I18nProvider from 'next-translate/I18nProvider';
import common from 'public/locales/en/common.json';
import { describe, expect, test, vi } from 'vitest';

vi.mock('next/router', () => ({ useRouter: () => ({ locale: 'en' }) }));

const settings = vi.hoisted(() => ({
    privacyPolicyArticleUrl: '/privacy-policy' as string | null,
    termsAndConditionsArticleUrl: '/terms' as string | null,
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: { settings } }],
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href, target }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
        <a href={href} target={target}>
            {children}
        </a>
    ),
}));

const RegistrationAgreements = () => (
    <>
        <p>{useRegistrationFormMeta().fields.gdprAgreement.label}</p>
        <p>{useRegistrationAfterOrderFormMeta().fields.privacyPolicy.label}</p>
    </>
);

describe('Registration consent', () => {
    test('the default consent only links to personal data processing', () => {
        settings.termsAndConditionsArticleUrl = '/terms';
        settings.privacyPolicyArticleUrl = '/privacy-policy';

        render(
            <I18nProvider config={{ defaultNS: 'common', keySeparator: false }} lang="en" namespaces={{ common }}>
                <p>
                    <PrivacyPolicyAgreement />
                </p>
            </I18nProvider>,
        );

        expect(screen.getByRole('paragraph')).toHaveTextContent(/^I agree to the processing of personal data\.$/);
        expect(screen.getByRole('link')).toHaveAttribute('href', '/privacy-policy');
    });

    test.each([
        ['/terms', '/privacy-policy'],
        [null, '/privacy-policy'],
        ['/terms', null],
    ])('both forms use the terms URL %s and privacy policy URL %s', (termsUrl, privacyUrl) => {
        settings.termsAndConditionsArticleUrl = termsUrl;
        settings.privacyPolicyArticleUrl = privacyUrl;
        render(
            <I18nProvider config={{ defaultNS: 'common', keySeparator: false }} lang="en" namespaces={{ common }}>
                <RegistrationAgreements />
            </I18nProvider>,
        );

        const labels = screen.getAllByRole('paragraph');
        expect(labels).toHaveLength(2);
        for (const label of labels) {
            expect(label).toHaveTextContent(
                /^I agree to the terms and conditions and the processing of personal data\.$/,
            );
            const terms = within(label).queryByRole('link', { name: 'terms and conditions' });
            const privacy = within(label).queryByRole('link', { name: 'processing of personal data' });

            if (termsUrl) {
                expect(terms).toHaveAttribute('href', termsUrl);
                expect(terms).toHaveAttribute('target', '_blank');
            } else {
                expect(terms).toBeNull();
            }
            if (privacyUrl) {
                expect(privacy).toHaveAttribute('href', privacyUrl);
                expect(privacy).toHaveAttribute('target', '_blank');
            } else {
                expect(privacy).toBeNull();
            }
        }
    });
});

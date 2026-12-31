import { Link, linkPlaceholderTwClass } from 'components/Basic/Link/Link';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import Trans from 'next-translate/Trans';

export const PrivacyPolicyAgreement: FC<{ includeTerms?: boolean }> = ({ includeTerms }) => {
    const [{ data: settingsData }] = useSettingsQuery();
    const privacyPolicyArticleUrl = settingsData?.settings?.privacyPolicyArticleUrl;
    const privacyPolicyLink = privacyPolicyArticleUrl ? (
        <Link className="inline text-sm" href={privacyPolicyArticleUrl} target="_blank" />
    ) : (
        <span className={linkPlaceholderTwClass} />
    );

    if (includeTerms) {
        const termsAndConditionsArticleUrl = settingsData?.settings?.termsAndConditionsArticleUrl;

        return (
            <Trans
                defaultTrans="I agree to the <lnk1>terms and conditions</lnk1> and the <lnk2>processing of personal data</lnk2>."
                i18nKey="RegistrationAgreementCheckbox"
                components={{
                    lnk1: termsAndConditionsArticleUrl ? (
                        <Link className="inline text-sm" href={termsAndConditionsArticleUrl} target="_blank" />
                    ) : (
                        <span className={linkPlaceholderTwClass} />
                    ),
                    lnk2: privacyPolicyLink,
                }}
            />
        );
    }

    return (
        <Trans
            defaultTrans="I agree to the <lnk1>processing of personal data</lnk1>."
            i18nKey="GdprAgreementCheckbox"
            components={{ lnk1: privacyPolicyLink }}
        />
    );
};

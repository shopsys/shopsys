import { Link } from 'components/Basic/Link/Link';
import { FormBlockAgreements } from 'components/Forms/Form/Form';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import Trans from 'next-translate/Trans';

export const ContactInformationSendOrderButton: FC = () => {
    const [{ data: settingsData }] = useSettingsQuery();
    const termsAndConditionsArticleUrl = settingsData?.settings?.termsAndConditionsArticleUrl;
    const privacyPolicyArticleUrl = settingsData?.settings?.privacyPolicyArticleUrl;

    return (
        // the agreement with the terms belongs to the submit button, so it is separated from the options by the section gap
        <FormBlockAgreements className="pt-5 pb-0">
            <div className="font-secondary text-sm font-semibold">
                <Trans
                    defaultTrans="By clicking on the Send order button, you agree with <lnk1>terms and conditions</lnk1> of the e-shop and with the <lnk2>processing of privacy policy</lnk2>."
                    i18nKey="ContactInformationInfo"
                    components={{
                        lnk1: termsAndConditionsArticleUrl ? (
                            <Link href={termsAndConditionsArticleUrl} target="_blank" />
                        ) : (
                            <span />
                        ),
                        lnk2: privacyPolicyArticleUrl ? (
                            <Link href={privacyPolicyArticleUrl} target="_blank" />
                        ) : (
                            <span />
                        ),
                    }}
                />
            </div>
        </FormBlockAgreements>
    );
};

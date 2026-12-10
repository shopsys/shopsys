import { Link } from 'components/Basic/Link/Link';
import { validateEmail } from 'components/Forms/validationRules';
import { FOOTER_LINK_COLOR_CLASS_NAME } from 'components/Layout/Footer/footerUtils';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import Trans from 'next-translate/Trans';
import { UseFormReturn } from 'react-hook-form';
import { twJoin } from 'tailwind-merge';
import { NewsletterFormType } from 'types/form';
import { FormMeta } from 'types/formMeta';
import { createFields } from 'utils/forms/createFields';
import { useFormWrapper } from 'utils/forms/useFormWrapper';
import { yupResolver } from 'utils/forms/yupResolver';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import * as Yup from 'yup';

export const useNewsletterForm = (): [UseFormReturn<NewsletterFormType>, NewsletterFormType] => {
    const { t } = useTranslation();
    const resolver = yupResolver<NewsletterFormType>(
        Yup.object().shape<Record<keyof NewsletterFormType, any>>({
            email: validateEmail(t),
        }),
    );
    const defaultValues = { email: '' };

    return [useFormWrapper(resolver, defaultValues), defaultValues];
};

export const useNewsletterFormMeta = (
    formName = 'newsletter-form',
): FormMeta<NewsletterFormType, { error: string; success: string }> => {
    const { t } = useTranslation();

    return {
        formName,
        messages: {
            error: t('Could not subscribe to newsletter'),
            success: t('You have successfully subscribed to our newsletter'),
        },
        fields: createFields<NewsletterFormType>({
            email: t('Your email'),
        }),
    };
};

// `inverted` is for the newsletter band on the brand background, `footer` takes the colors of the footer theme
type NewsletterSubscriptionAgreementTone = 'inverted' | 'footer';

export const useNewsletterSubscriptionAgreement = (tone: NewsletterSubscriptionAgreementTone = 'inverted') => {
    const [{ data: settingsData }] = useSettingsQuery();
    const privacyPolicyArticleUrl = settingsData?.settings?.privacyPolicyArticleUrl;
    const isFooterTone = tone === 'footer';

    return (
        <Trans
            defaultTrans="You agree to receive our newsletter and can unsubscribe at any time. See our <lnk1>privacy policy</lnk1>."
            i18nKey="NewsletterSubscriptionAgreement"
            components={{
                lnk1: privacyPolicyArticleUrl ? (
                    // the link does not break, so a longer translation wraps before it instead of splitting it in two lines
                    <Link
                        className={twJoin('whitespace-nowrap', isFooterTone && FOOTER_LINK_COLOR_CLASS_NAME)}
                        href={privacyPolicyArticleUrl}
                        target="_blank"
                        tone={isFooterTone ? 'subtle' : 'inverted'}
                    />
                ) : (
                    <span />
                ),
            }}
        />
    );
};

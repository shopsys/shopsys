import Trans from 'next-translate/Trans';
import { twMergeCustom } from 'utils/twMerge';
import { useNewsletterSubscriptionAgreement } from './newsletterFormMeta';

export const FooterNewsletterText: FC = ({ className }) => (
    <p className={twMergeCustom('text-footer-foreground-less text-sm leading-5.5', className)}>
        <Trans
            defaultTrans="Sign up for our newsletter and be the first to hear about new arrivals, member-only deals and buying tips."
            i18nKey="FooterNewsletterText"
        />
    </p>
);

export const FooterNewsletterAgreement: FC = () => {
    const newsletterSubscriptionAgreement = useNewsletterSubscriptionAgreement('footer');

    // the consent is a note under the form, a size smaller than the other texts of the footer
    return <p className="text-footer-foreground-less text-xs leading-4.5">{newsletterSubscriptionAgreement}</p>;
};

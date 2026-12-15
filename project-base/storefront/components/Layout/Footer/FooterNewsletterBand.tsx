import { MailIcon } from 'components/Basic/Icon/MailIcon';
import { Link } from 'components/Basic/Link/Link';
import { Webline } from 'components/Layout/Webline/Webline';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import Trans from 'next-translate/Trans';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

/**
 * The newsletter above the footer: the title and the text centred, the form (or its skeleton) and the consent read
 * from the left.
 */
export const FooterNewsletterBand: FC = ({ children }) => {
    const { t } = useTranslation();

    return (
        <div
            className="relative overflow-hidden bg-footer-newsletter-background text-footer-foreground"
            data-footer-newsletter
        >
            <FooterNewsletterEnvelopes />

            <Webline className="relative flex flex-col items-center py-10 vl:py-16 text-center lg:py-14">
                <h2 className="text-balance text-2xl text-footer-foreground vl:text-4xl leading-8 vl:leading-11 md:text-3xl md:leading-9">
                    {t('Get 15% off your next purchase')}
                </h2>
                <p className="mt-2 vl:mt-3 max-w-140 text-pretty text-footer-foreground-less text-md vl:text-lg leading-6 vl:leading-7">
                    <Trans
                        defaultTrans="Sign up for our newsletter and be the first to hear about new arrivals, member-only deals and buying tips."
                        i18nKey="FooterNewsletterText"
                    />
                </p>

                <div className="mt-6 vl:mt-8 flex w-full max-w-140 flex-col gap-2.5 text-left">
                    {children}

                    <FooterNewsletterAgreement />
                </div>
            </Webline>
        </div>
    );
};

const FooterNewsletterAgreement: FC = () => {
    const [{ data: settingsData }] = useSettingsQuery();
    const privacyPolicyArticleUrl = settingsData?.settings?.privacyPolicyArticleUrl;

    return (
        <p className="text-footer-foreground-less text-xs leading-4.5">
            <Trans
                defaultTrans="You agree to receive our newsletter and can unsubscribe at any time. See our <lnk1>privacy policy</lnk1>."
                i18nKey="NewsletterSubscriptionAgreement"
                components={{
                    lnk1: privacyPolicyArticleUrl ? (
                        // the link does not break, so a longer translation wraps before it
                        <Link
                            className="whitespace-nowrap text-footer-foreground-less hover:text-footer-foreground active:text-footer-foreground"
                            href={privacyPolicyArticleUrl}
                            target="_blank"
                            tone="subtle"
                        />
                    ) : (
                        <span />
                    ),
                }}
            />
        </p>
    );
};

const ENVELOPE_LINE_CLASS_NAME = 'text-footer-newsletter-decoration-strong';
const ENVELOPE_SOFT_CLASS_NAME = 'text-footer-newsletter-decoration';

type Envelope = {
    className: string;
    isFilled?: boolean;
};

// two small envelopes in the corners on a phone, more beside the content from the vl and the xl breakpoints
const ENVELOPES: Envelope[] = [
    {
        className: twJoin(
            ENVELOPE_SOFT_CLASS_NAME,
            'bottom-2 left-3 size-10 -rotate-22 lg:top-[70%] lg:bottom-auto lg:left-[3%] lg:size-12',
        ),
    },
    {
        className: twJoin(
            ENVELOPE_SOFT_CLASS_NAME,
            'top-2 right-3 size-9 rotate-18 lg:top-[13%] lg:right-[3%] lg:size-11',
        ),
    },
    {
        className: twJoin(ENVELOPE_LINE_CLASS_NAME, 'top-[22%] left-[8%] vl:block hidden size-19 -rotate-10'),
        isFilled: true,
    },
    {
        className: twJoin(ENVELOPE_LINE_CLASS_NAME, 'top-[54%] right-[7%] vl:block hidden size-17.5 rotate-9'),
        isFilled: true,
    },
    { className: twJoin(ENVELOPE_LINE_CLASS_NAME, 'top-[64%] left-[19%] hidden size-9.5 rotate-12 xl:block') },
    { className: twJoin(ENVELOPE_SOFT_CLASS_NAME, 'top-[12%] left-[21%] hidden size-8 rotate-8 xl:block') },
    { className: twJoin(ENVELOPE_LINE_CLASS_NAME, 'top-[20%] right-[18%] hidden size-9 -rotate-14 xl:block') },
    { className: twJoin(ENVELOPE_SOFT_CLASS_NAME, 'top-[82%] right-[13%] hidden size-7.5 -rotate-6 xl:block') },
];

// a filled envelope is a rectangle drawn under the outline icon, which would otherwise paint over its flap
const FooterNewsletterEnvelopes: FC = () => (
    <div aria-hidden className="pointer-events-none absolute inset-0">
        {ENVELOPES.map(({ className, isFilled }) => (
            <span key={className} className={twJoin('absolute', className)}>
                {isFilled && (
                    <svg className="absolute inset-0 size-full fill-footer-newsletter-decoration" viewBox="0 0 24 24">
                        <rect height="14" rx="2" width="18" x="3" y="5" />
                    </svg>
                )}
                <MailIcon className="relative size-full" />
            </span>
        ))}
    </div>
);

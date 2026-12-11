import { MailIcon } from 'components/Basic/Icon/MailIcon';
import { Webline } from 'components/Layout/Webline/Webline';
import { type CSSProperties } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import {
    FOOTER_NEWSLETTER_CLASS_NAME,
    FOOTER_NEWSLETTER_FORM_CLASS_NAME,
    FOOTER_NEWSLETTER_TEXT_CLASS_NAME,
    FOOTER_NEWSLETTER_TITLE_CLASS_NAME,
} from './footerUtils';
import { FooterNewsletterText } from './NewsletterForm/FooterNewsletterText';

/**
 * The band above the footer with the newsletter in its middle, shared with the placeholder, which replaces
 * the form with a skeleton.
 */
export const FooterNewsletterBand: FC = ({ children }) => {
    const { t } = useTranslation();

    return (
        <div
            className="relative overflow-hidden bg-footer-newsletter-background text-footer-foreground"
            data-footer-newsletter
        >
            <FooterNewsletterEnvelopes />

            <Webline className={FOOTER_NEWSLETTER_CLASS_NAME}>
                <h2 className={FOOTER_NEWSLETTER_TITLE_CLASS_NAME}>{t('Get 15% off your next purchase')}</h2>
                <FooterNewsletterText className={FOOTER_NEWSLETTER_TEXT_CLASS_NAME} />

                <div className={FOOTER_NEWSLETTER_FORM_CLASS_NAME}>{children}</div>
            </Webline>
        </div>
    );
};

const ENVELOPE_LINE_CLASS_NAME = 'text-footer-newsletter-decoration-strong';
const ENVELOPE_SOFT_CLASS_NAME = 'text-footer-newsletter-decoration';

type Envelope = {
    className: string;
    // how long one float up and back takes and how far into it the envelope starts, different for each envelope, so
    // they never move together
    floatDuration: string;
    floatDelay: string;
    isFilled?: boolean;
};

// on a phone only two small envelopes fit, in the corners over and under the content; the larger ones come with the
// space beside the content from the vl breakpoint and the ones closest to it from the xl breakpoint
const ENVELOPES: Envelope[] = [
    {
        className: twJoin(
            ENVELOPE_SOFT_CLASS_NAME,
            'bottom-2 left-3 size-10 -rotate-22 lg:top-[70%] lg:bottom-auto lg:left-[3%] lg:size-12',
        ),
        floatDuration: '4.6s',
        floatDelay: '-1s',
    },
    {
        className: twJoin(
            ENVELOPE_SOFT_CLASS_NAME,
            'top-2 right-3 size-9 rotate-18 lg:top-[13%] lg:right-[3%] lg:size-11',
        ),
        floatDuration: '5.4s',
        floatDelay: '-3.2s',
    },
    {
        className: 'top-[22%] left-[8%] vl:block hidden size-19 -rotate-10',
        floatDuration: '6s',
        floatDelay: '-2s',
        isFilled: true,
    },
    {
        className: 'top-[54%] right-[7%] vl:block hidden size-17.5 rotate-9',
        floatDuration: '5.2s',
        floatDelay: '-4.4s',
        isFilled: true,
    },
    {
        className: twJoin(ENVELOPE_LINE_CLASS_NAME, 'top-[64%] left-[19%] hidden size-9.5 rotate-12 xl:block'),
        floatDuration: '4.2s',
        floatDelay: '-1.6s',
    },
    {
        className: twJoin(ENVELOPE_SOFT_CLASS_NAME, 'top-[12%] left-[21%] hidden size-8 rotate-8 xl:block'),
        floatDuration: '5.8s',
        floatDelay: '-3.8s',
    },
    {
        className: twJoin(ENVELOPE_LINE_CLASS_NAME, 'top-[20%] right-[18%] hidden size-9 -rotate-14 xl:block'),
        floatDuration: '4.8s',
        floatDelay: '-2.6s',
    },
    {
        className: twJoin(ENVELOPE_SOFT_CLASS_NAME, 'top-[82%] right-[13%] hidden size-7.5 -rotate-6 xl:block'),
        floatDuration: '5.6s',
        floatDelay: '-0.4s',
    },
];

// small envelopes scattered along both sides of the band, the middle stays free for the content
const FooterNewsletterEnvelopes: FC = () => (
    <div aria-hidden className="pointer-events-none absolute inset-0">
        {ENVELOPES.map((envelope) => (
            <FooterNewsletterEnvelope key={envelope.className} {...envelope} />
        ))}
    </div>
);

// the timing comes inline, it overrides the duration and the delay of the shared animation for this one envelope
const FooterNewsletterEnvelope: FC<Envelope> = ({ className, floatDuration, floatDelay, isFilled }) => {
    const envelopeClassName = twJoin('absolute motion-safe:animate-envelope-float', className);
    const floatStyle = { animationDuration: floatDuration, animationDelay: floatDelay };

    if (isFilled) {
        return <FooterNewsletterFilledEnvelope className={envelopeClassName} style={floatStyle} />;
    }

    return <MailIcon className={envelopeClassName} style={floatStyle} />;
};

// the outline icon paints its body over the stroke of the flap when it is filled, so the fill is a rectangle of
// the shape of the envelope drawn under the icon
const FooterNewsletterFilledEnvelope: FC<{ style: CSSProperties }> = ({ className, style }) => (
    <span className={className} style={style}>
        <svg className="absolute inset-0 size-full fill-footer-newsletter-decoration" viewBox="0 0 24 24">
            <rect height="14" rx="2" width="18" x="3" y="5" />
        </svg>
        <MailIcon className="relative size-full text-footer-newsletter-decoration-strong" />
    </span>
);

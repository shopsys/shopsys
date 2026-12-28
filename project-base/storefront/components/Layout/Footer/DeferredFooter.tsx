import { FOOTER_THEME } from 'config/theme';
import { TIDs } from 'cypress/tids';
import dynamic from 'next/dynamic';
import { useSessionStore } from 'store/useSessionStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useDeferredRender, useDelayedRender } from 'utils/useDeferredRender';
import { useFooterArticles } from './footerUtils';
import { DeferredNewsletterForm } from './NewsletterForm/DeferredNewsletterForm';

const Footer = dynamic(() => import('./Footer').then((component) => component.Footer));

const FooterPlaceholder = dynamic(() => import('./FooterPlaceholder').then((component) => component.FooterPlaceholder));

export const DeferredFooter = () => {
    const { t } = useTranslation();
    const shouldRender = useDeferredRender('footer');
    const hadClientSideNavigation = useSessionStore((s) => s.hadClientSideNavigation);
    const initiallyReady = !shouldRender || typeof window === 'undefined' || hadClientSideNavigation;

    return (
        <footer
            aria-label={t('Site information and navigation', { ns: 'accessibility' })}
            className="bg-footer-background text-footer-foreground mt-auto h-fit"
            data-footer-theme={FOOTER_THEME}
            data-tid={TIDs.site_footer}
        >
            <FooterSection delay={300} initiallyReady={initiallyReady} inertUntilLive={shouldRender}>
                <DeferredNewsletterForm />
            </FooterSection>
            <FooterSection delay={150} initiallyReady={initiallyReady}>
                <FooterContent shouldRender={shouldRender} />
            </FooterSection>
        </footer>
    );
};

// Keep each section's server HTML until its own transition so the two mounts don't block the same task.
type FooterSectionProps = {
    delay: number;
    initiallyReady: boolean;
    inertUntilLive?: boolean;
};

const FooterSection: FC<FooterSectionProps> = ({ children, delay, initiallyReady, inertUntilLive }) => {
    const isLive = useDelayedRender(initiallyReady, delay);

    if (!isLive) {
        return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} inert={inertUntilLive} />;
    }

    // Prevent input in the server form that would be lost when the live form replaces it.
    return <div inert={inertUntilLive && typeof window === 'undefined'}>{children}</div>;
};

const FooterContent = ({ shouldRender }: { shouldRender: boolean }) => {
    const footerArticles = useFooterArticles();

    return shouldRender ? (
        <Footer footerArticles={footerArticles} />
    ) : (
        <FooterPlaceholder footerArticles={footerArticles} />
    );
};

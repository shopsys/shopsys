import { Link } from 'components/Basic/Link/Link';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

/**
 * Help under the next step of an empty page (an error page, a search without results) for a customer who cannot continue on their own.
 */
export const EmptyStateHelpNote: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [contactFormUrl] = getInternationalizedStaticUrls(['/contact-form'], url);

    return (
        <p className="text-text-less text-sm">
            {t('Need help?')} <Link href={contactFormUrl}>{t('Contact us')}</Link>.
        </p>
    );
};

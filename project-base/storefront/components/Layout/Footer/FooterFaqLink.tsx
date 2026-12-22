import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useFaqCountQuery } from 'graphql/requests/faq/queries/FaqCountQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';

export const FooterFaqLink: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [{ data }] = useFaqCountQuery();

    if (!data?.faqItems.totalCount) {
        return null;
    }

    return (
        <ExtendedNextLink
            className="text-footer-link hover:text-footer-link-hovered text-sm leading-6"
            href={getInternationalizedStaticUrl('/faq', url)}
        >
            {t('Questions and answers')}
        </ExtendedNextLink>
    );
};

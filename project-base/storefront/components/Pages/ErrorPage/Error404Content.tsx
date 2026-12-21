import { SignpostIcon } from 'components/Basic/Icon/SignpostIcon';
import { Link } from 'components/Basic/Link/Link';
import { PageSearch } from 'components/Blocks/PageSearch/PageSearch';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import Trans from 'next-translate/Trans';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { ErrorPage } from './ErrorPage';

export const Error404Content: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [contactFormUrl] = getInternationalizedStaticUrls(['/contact-form'], url);

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.not_found);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CommonLayout defaultTitle={t('Something wrong happened... Page not found')}>
            <ErrorPage
                heading={t('Page not found')}
                icon={SignpostIcon}
                text={
                    <Trans
                        components={{ lnk: <Link href="/" /> }}
                        defaultTrans="The address may be wrong or the page has moved. Search for what you need, or go back to the <lnk>home page</lnk>."
                        i18nKey="Error404Description"
                    />
                }
            >
                <PageSearch inputId="error-page-search" />

                <p className="text-text-less text-sm text-balance">
                    <Trans
                        defaultTrans="<lnk>Tell us what went missing</lnk> and we will help you find it."
                        i18nKey="Error404HelpNote"
                        components={{
                            lnk: <Link href={contactFormUrl} />,
                        }}
                    />
                </p>
            </ErrorPage>
        </CommonLayout>
    );
};

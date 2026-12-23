import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { DocumentIcon } from 'components/Basic/Icon/DocumentIcon';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const BlogCategoryEmptyState: FC = () => {
    const { t } = useTranslation();
    const [{ data: settingsData }] = useSettingsQuery({ requestPolicy: 'cache-only' });
    const mainBlogCategoryUrl = settingsData?.settings?.mainBlogCategoryData.mainBlogCategoryUrl;

    return (
        <EmptyState
            description={t('Check back later, or read the other articles in the meantime.')}
            icon={DocumentIcon}
            title={t('There are no articles here yet')}
        >
            {mainBlogCategoryUrl && (
                <LinkButton href={mainBlogCategoryUrl} type="blogCategory">
                    {t('All articles')}
                </LinkButton>
            )}
        </EmptyState>
    );
};

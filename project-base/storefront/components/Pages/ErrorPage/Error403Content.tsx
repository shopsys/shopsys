import { EmptyStateHelpNote } from 'components/Basic/EmptyState/EmptyStateHelpNote';
import { LockIcon } from 'components/Basic/Icon/LockIcon';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ErrorPage } from './ErrorPage';

export const Error403Content: FC = () => {
    const { t } = useTranslation();

    return (
        <CommonLayout defaultTitle={t('Something wrong happened... Page not found')}>
            <ErrorPage
                heading={t('Access denied')}
                icon={LockIcon}
                tid={TIDs.error_403_page}
                text={t(
                    'Your account does not have access to this page. Ask the administrator of your company account, or keep browsing.',
                )}
            >
                <LinkButton href="/" skeletonType="homepage">
                    {t('Go to the home page')}
                </LinkButton>

                <EmptyStateHelpNote />
            </ErrorPage>
        </CommonLayout>
    );
};

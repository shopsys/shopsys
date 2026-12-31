import { EmptyPageSuggestions } from 'components/Blocks/EmptyPageSuggestions/EmptyPageSuggestions';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ErrorPage } from './ErrorPage';
import { ErrorPageUsefulLinks } from './ErrorPageUsefulLinks';

export const Error403Content: FC = () => {
    const { t } = useTranslation();

    return (
        <CommonLayout defaultTitle={t('Something wrong happened... Page not found')}>
            <VerticalStack gap="md">
                <ErrorPage
                    heading={t('Access denied')}
                    statusCode="403"
                    text={t("Sorry, you don't have permission to access this page, but you can continue from here.")}
                >
                    <div data-tid={TIDs.error_403_page} className="w-full">
                        <ErrorPageUsefulLinks />
                    </div>
                </ErrorPage>

                {/* a customer without access to a page may be without the right to buy as well */}
                <EmptyPageSuggestions isAddToCartHidden />
            </VerticalStack>
        </CommonLayout>
    );
};

import { EmptyStateHelpNote } from 'components/Basic/EmptyState/EmptyStateHelpNote';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import { Button } from 'components/Forms/Button/Button';
import { ErrorLayout } from 'components/Layout/ErrorLayout';
import { isWithToastAndConsoleErrorDebugging } from 'utils/errors/isWithErrorDebugging';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ErrorPage } from './ErrorPage';

type Error500ContentProps = {
    err?: string;
};

export const Error500Content: FC<Error500ContentProps> = ({ err }) => {
    const { t } = useTranslation();

    return (
        <ErrorLayout>
            <ErrorPage heading={t('Something went wrong')} icon={WarningIcon} text={t('Please try again in a moment.')}>
                <Button onClick={() => window.location.reload()}>{t('Try again')}</Button>

                <EmptyStateHelpNote />
            </ErrorPage>

            {isWithToastAndConsoleErrorDebugging && err && (
                <div className="my-3 flex justify-center">
                    <div className="rounded-detail bg-background-more">
                        <div className="p-3">
                            <p>{err}</p>
                        </div>
                    </div>
                </div>
            )}
        </ErrorLayout>
    );
};

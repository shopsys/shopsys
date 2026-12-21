import { WrenchIcon } from 'components/Basic/Icon/WrenchIcon';
import { Button } from 'components/Forms/Button/Button';
import { ErrorLayout } from 'components/Layout/ErrorLayout';
import { useRouter } from 'next/router';
import { useEffect, useEffectEvent } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ErrorPage } from './ErrorPage';

export const Error503Content: FC = () => {
    const { t } = useTranslation();
    const router = useRouter();

    const onRouteChangeComplete = useEffectEvent(() => {
        router.reload();
    });

    useEffect(() => {
        router.events.on('routeChangeComplete', onRouteChangeComplete);

        return () => {
            router.events.off('routeChangeComplete', onRouteChangeComplete);
        };
    }, [router.events]);

    return (
        <ErrorLayout>
            <ErrorPage
                heading={t('We are doing maintenance')}
                icon={WrenchIcon}
                text={t('The shop will be back shortly.')}
            >
                <Button onClick={() => window.location.reload()}>{t('Try again')}</Button>
            </ErrorPage>
        </ErrorLayout>
    );
};

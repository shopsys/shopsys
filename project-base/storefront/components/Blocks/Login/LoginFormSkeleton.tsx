import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';

// Mirrors the single-column LoginForm, so nothing moves when the form replaces it.
export const LoginFormSkeleton: FC = () => {
    const { t } = useTranslation();
    const [{ data: settingsData }] = useSettingsQuery();
    const socialNetworks = settingsData?.settings?.socialNetworkLoginConfig ?? [];

    return (
        <div aria-label={t('Loading login form', { ns: 'accessibility' })} role="status">
            <div aria-hidden="true" className="flex w-full flex-col gap-4">
                <Skeleton className="rounded-input h-14 w-full" />
                <Skeleton className="rounded-input h-14 w-full" />
                <div className="flex h-5 items-center justify-end">
                    <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="rounded-button h-10 w-full sm:h-14" />

                {socialNetworks.length > 0 && (
                    <>
                        <div className="flex h-5 items-center gap-3">
                            <div className="bg-background-accent-less h-px flex-1" />
                            <Skeleton className="h-4 w-36" />
                            <div className="bg-background-accent-less h-px flex-1" />
                        </div>

                        <div className="flex flex-col gap-3">
                            {socialNetworks.map((socialNetwork) => (
                                <Skeleton className="rounded-input h-11.5 w-full" key={socialNetwork} />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

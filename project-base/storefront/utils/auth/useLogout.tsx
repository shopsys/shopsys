import { Button } from 'components/Forms/Button/Button';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useProductLists } from 'components/providers/ProductListsProvider';
import { useLogoutMutation } from 'graphql/requests/auth/mutations/LogoutMutation.generated';
import { useLogoutStore } from 'store/useLogoutStore';
import { usePersistStore } from 'store/usePersistStore';
import { getAuthMutationFetcher } from 'utils/auth/authMutationFetcher';
import { storeAuthNotification } from 'utils/auth/authNotificationStorage';
import { performAuthHardNavigation } from 'utils/auth/performAuthHardNavigation';
import { withAuthLock } from 'utils/auth/withAuthLock';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { clearOrderConfirmationContext } from 'utils/order/orderConfirmationContextStorage';
import { dismissToast, runWithToast } from 'utils/toasts/deferredToast';
import { showErrorMessage } from 'utils/toasts/showErrorMessage';
import { dispatchBroadcastChannel } from 'utils/useBroadcastChannel';
import { v4 as uuid } from 'uuid';

export const useLogout = () => {
    const { t } = useTranslation();
    const { invalidateSession } = useProductLists();
    const [, logoutMutation] = useLogoutMutation();

    const resetContactInformation = usePersistStore((s) => s.resetContactInformation);
    const updateProductListUuids = usePersistStore((s) => s.updateProductListUuids);

    const domainConfig = useDomainConfig();

    const logout = async () => {
        const { domainId } = domainConfig;
        const { logoutDeadlineByDomain, setLogoutDeadline } = useLogoutStore.getState();
        if (logoutDeadlineByDomain[domainId] !== undefined) {
            return;
        }

        setLogoutDeadline(domainId, Date.now() + 60_000);
        const progressToastId = `logout-${domainId}-${uuid()}`;
        const errorToastId = `${progressToastId}-error`;
        let slowMessageTimeout: ReturnType<typeof setTimeout> | undefined;
        let isLogoutSuccessful = false;

        const showLogoutProgress = () => {
            runWithToast(
                (toast) =>
                    toast.loading(t<string>('Logging out...'), {
                        toastId: progressToastId,
                        role: 'status',
                        closeButton: false,
                        closeOnClick: false,
                        draggable: false,
                        autoClose: false,
                    }),
                progressToastId,
            );
        };

        const showSlowLogoutMessage = () => {
            runWithToast(
                (toast) =>
                    toast.update(progressToastId, {
                        render: t<string>('Logging out is taking longer than usual. Please wait.'),
                    }),
                progressToastId,
            );
        };

        const retryLogout = () => {
            dismissToast(errorToastId);
            void logout();
        };

        const showLogoutError = () => {
            showErrorMessage(t('Unable to log out. Please try again.'), undefined, {
                toastId: errorToastId,
                action: (
                    <Button size="small" variant="tertiary" onClick={retryLogout}>
                        {t('Try again')}
                    </Button>
                ),
            });
        };

        try {
            showLogoutProgress();
            slowMessageTimeout = setTimeout(showSlowLogoutMessage, 10_000);
            const logoutResult = await logoutMutation(
                {},
                {
                    // URQL may need to refresh first; lock only the request that clears the cookies.
                    fetch: (input, init) =>
                        withAuthLock(domainId, (signal) =>
                            getAuthMutationFetcher(domainConfig)(input, { ...init, signal }),
                        ),
                },
            );

            if (logoutResult.data?.Logout) {
                invalidateSession();
                dispatchBroadcastChannel('reloadPage', domainId);
                resetContactInformation();
                clearOrderConfirmationContext();
                updateProductListUuids({});
                storeAuthNotification(domainId, 'logout');
                isLogoutSuccessful = true;
                performAuthHardNavigation();
            } else {
                showLogoutError();
            }
        } catch {
            showLogoutError();
        } finally {
            clearTimeout(slowMessageTimeout);
            dismissToast(progressToastId);
            if (!isLogoutSuccessful) {
                setLogoutDeadline(domainId, undefined);
            }
        }
    };

    return logout;
};

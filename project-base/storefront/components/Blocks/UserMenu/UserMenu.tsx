import { DocumentIcon } from 'components/Basic/Icon/DocumentIcon';
import { ExitIcon } from 'components/Basic/Icon/ExitIcon';
import { GridIcon } from 'components/Basic/Icon/GridIcon';
import { HeartIcon } from 'components/Basic/Icon/HeartIcon';
import { LockIcon } from 'components/Basic/Icon/LockIcon';
import { OrderIcon } from 'components/Basic/Icon/OrderIcon';
import { SparklesIcon } from 'components/Basic/Icon/SparklesIcon';
import { StarIcon } from 'components/Basic/Icon/StarIcon';
import { UserEditIcon } from 'components/Basic/Icon/UserEditIcon';
import { UserIcon } from 'components/Basic/Icon/UserIcon';
import {
    MenuIconicItemUserAuthenticatedContentListItem,
    MenuIconicSubItemLink,
} from 'components/Layout/Header/MenuIconic/MenuIconicElements';
import { SalesRepresentative } from 'components/Layout/Header/MenuIconic/SalesRepresentative';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { TIDs } from 'cypress/tids';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { useLogoutStore } from 'store/useLogoutStore';
import { useSessionStore } from 'store/useSessionStore';
import { twJoin } from 'tailwind-merge';
import { useLogout } from 'utils/auth/useLogout';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import { useFocusTrap } from 'utils/useFocusTrap';
import { useUserProfileSectionLabel } from 'utils/user/useUserProfileSectionLabel';

type UserMenuProps = {
    className?: string;
    hideFocusTrap?: boolean;
    onMenuClose?: () => void;
};

export const UserMenu: FC<UserMenuProps> = ({ className, hideFocusTrap, onMenuClose }) => {
    const { t } = useTranslation();
    const pathname = usePathname();
    const logout = useLogout();
    const user = useCurrentCustomerData();
    const setIsUserMenuOpen = useSessionStore((s) => s.setIsUserMenuOpen);
    const contentRef = useRef<HTMLDivElement>(null);
    const closeUserMenu = onMenuClose ?? (() => setIsUserMenuOpen(false));

    const { currentCustomerUserUuid, canManageUsers, canViewDashboard, canViewOrders, canViewComplaints } =
        useAuthorization();
    const { url, domainId } = useDomainConfig();
    const isLoggingOut = useLogoutStore((s) => s.logoutDeadlineByDomain[domainId] !== undefined);
    const [{ data: settingsData }] = useSettingsQuery({ requestPolicy: 'cache-only' });
    const areProductReviewsEnabled = settingsData?.settings?.productReviewsEnabled === true;
    const isStorefrontMcpEnabled = settingsData?.settings?.storefrontMcpEnabled === true;
    const [
        customerDashboardUrl,
        customerOrdersUrl,
        customerComplaintsUrl,
        customerMyReviewsUrl,
        customerEditProfileUrl,
        wishlistUrl,
        customerChangePasswordUrl,
        customerUsersUrl,
        customerAiAgentsUrl,
    ] = getInternationalizedStaticUrls(
        [
            '/customer',
            '/customer/orders',
            '/customer/complaints',
            '/customer/my-reviews',
            '/customer/edit-profile',
            '/wishlist',
            '/customer/change-password',
            '/customer/users',
            '/customer/ai-agents',
        ],
        url,
    );
    const userProfileSectionLabel = useUserProfileSectionLabel();
    const logoutAndCloseUserMenu = () => {
        closeUserMenu();
        void logout();
    };

    useFocusTrap(hideFocusTrap ? undefined : contentRef);

    return (
        <div
            aria-label={t('User account information', { ns: 'accessibility' })}
            className={twMergeCustom('flex flex-col gap-3', className)}
            ref={contentRef}
        >
            <div className="bg-background-accent-less flex flex-col gap-1 rounded-xl px-3 py-4">
                <span className="h5">
                    {user?.firstName} {user?.lastName}
                </span>
                {user?.companyName && <span className="h6 text-text-less">{user.companyName}</span>}
                <span
                    className={twJoin(
                        'max-w-64 overflow-x-auto text-sm font-semibold whitespace-nowrap',
                        '[&::-webkit-scrollbar-thumb]:bg-background-most [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent',
                    )}
                >
                    {user?.email}
                </span>
            </div>

            <nav aria-label={t('User account navigation', { ns: 'accessibility' })}>
                <ul className="flex flex-col gap-2">
                    {currentCustomerUserUuid && canViewDashboard && (
                        <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerDashboardUrl}>
                            <MenuIconicSubItemLink
                                ariaLabel={t('Go to account overview', { ns: 'accessibility' })}
                                href={customerDashboardUrl}
                                isActive={pathname === customerDashboardUrl}
                                tid={TIDs.user_menu_account_overview_link}
                                type="customerDashboard"
                                onClick={closeUserMenu}
                            >
                                <GridIcon className="size-6" />
                                {t('Account overview')}
                            </MenuIconicSubItemLink>
                        </MenuIconicItemUserAuthenticatedContentListItem>
                    )}

                    {canViewOrders && (
                        <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerOrdersUrl}>
                            <MenuIconicSubItemLink
                                ariaLabel={t('Go to my orders page', { ns: 'accessibility' })}
                                href={customerOrdersUrl}
                                isActive={pathname === customerOrdersUrl}
                                tid={TIDs.user_menu_my_orders_link}
                                type="orderList"
                                onClick={closeUserMenu}
                            >
                                <OrderIcon className="size-6" />
                                {t('My orders')}
                            </MenuIconicSubItemLink>
                        </MenuIconicItemUserAuthenticatedContentListItem>
                    )}

                    {canViewComplaints && (
                        <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerComplaintsUrl}>
                            <MenuIconicSubItemLink
                                ariaLabel={t('Go to my complaints page', { ns: 'accessibility' })}
                                href={customerComplaintsUrl}
                                isActive={pathname === customerComplaintsUrl}
                                tid={TIDs.user_menu_my_complaints_link}
                                type="complaintList"
                                onClick={closeUserMenu}
                            >
                                <DocumentIcon className="size-6" />
                                {t('My complaints')}
                            </MenuIconicSubItemLink>
                        </MenuIconicItemUserAuthenticatedContentListItem>
                    )}

                    {areProductReviewsEnabled && (
                        <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerMyReviewsUrl}>
                            <MenuIconicSubItemLink
                                ariaLabel={t('Go to my reviews page', { ns: 'accessibility' })}
                                href={customerMyReviewsUrl}
                                isActive={pathname === customerMyReviewsUrl}
                                tid={TIDs.user_menu_my_reviews_link}
                                type="myReviews"
                                onClick={closeUserMenu}
                            >
                                <StarIcon className="size-6" />
                                {t('My reviews')}
                            </MenuIconicSubItemLink>
                        </MenuIconicItemUserAuthenticatedContentListItem>
                    )}

                    {canManageUsers && (
                        <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerUsersUrl}>
                            <MenuIconicSubItemLink
                                ariaLabel={t('Go to customer users page', { ns: 'accessibility' })}
                                href={customerUsersUrl}
                                isActive={pathname === customerUsersUrl}
                                tid={TIDs.user_menu_customer_users_link}
                                type="customer-users"
                                onClick={closeUserMenu}
                            >
                                <UserIcon className="size-6" />
                                {t('Customer users')}
                            </MenuIconicSubItemLink>
                        </MenuIconicItemUserAuthenticatedContentListItem>
                    )}

                    <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerEditProfileUrl}>
                        <MenuIconicSubItemLink
                            ariaLabel={t('Go to edit profile page', { ns: 'accessibility' })}
                            href={customerEditProfileUrl}
                            isActive={pathname === customerEditProfileUrl}
                            tid={TIDs.user_menu_edit_profile_link}
                            type="editProfile"
                            onClick={closeUserMenu}
                        >
                            <UserEditIcon className="size-6" />
                            {userProfileSectionLabel}
                        </MenuIconicSubItemLink>
                    </MenuIconicItemUserAuthenticatedContentListItem>

                    <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === wishlistUrl}>
                        <MenuIconicSubItemLink
                            ariaLabel={t('Go to wishlist page', { ns: 'accessibility' })}
                            href={wishlistUrl}
                            isActive={pathname === wishlistUrl}
                            type="wishlist"
                            onClick={closeUserMenu}
                        >
                            <HeartIcon className="size-6" />
                            {t('Wishlist')}
                        </MenuIconicSubItemLink>
                    </MenuIconicItemUserAuthenticatedContentListItem>

                    {isStorefrontMcpEnabled && (
                        <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerAiAgentsUrl}>
                            <MenuIconicSubItemLink
                                ariaLabel={t('Go to AI assistants page', { ns: 'accessibility' })}
                                href={customerAiAgentsUrl}
                                isActive={pathname === customerAiAgentsUrl}
                                type="aiAgents"
                                onClick={closeUserMenu}
                            >
                                <SparklesIcon className="size-6" />
                                {t('AI assistants')}
                            </MenuIconicSubItemLink>
                        </MenuIconicItemUserAuthenticatedContentListItem>
                    )}

                    <MenuIconicItemUserAuthenticatedContentListItem isActive={pathname === customerChangePasswordUrl}>
                        <MenuIconicSubItemLink
                            ariaLabel={t('Go to change password page', { ns: 'accessibility' })}
                            href={customerChangePasswordUrl}
                            isActive={pathname === customerChangePasswordUrl}
                            tid={TIDs.user_menu_change_password_link}
                            type="changePassword"
                            onClick={closeUserMenu}
                        >
                            <LockIcon className="size-6" />
                            {t('Change password')}
                        </MenuIconicSubItemLink>
                    </MenuIconicItemUserAuthenticatedContentListItem>

                    <MenuIconicItemUserAuthenticatedContentListItem className="mt-2">
                        <MenuIconicSubItemLink
                            tid={TIDs.user_menu_logout}
                            title={t('Logout')}
                            disabled={isLoggingOut}
                            onClick={logoutAndCloseUserMenu}
                        >
                            <ExitIcon className="size-6" />
                            {isLoggingOut ? t('Logging out...') : t('Logout')}
                        </MenuIconicSubItemLink>
                    </MenuIconicItemUserAuthenticatedContentListItem>
                </ul>
            </nav>

            <SalesRepresentative onContactClick={closeUserMenu} />
        </div>
    );
};

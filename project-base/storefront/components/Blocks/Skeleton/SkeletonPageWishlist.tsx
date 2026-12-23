import { Webline } from 'components/Layout/Webline/Webline';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModuleWishlist } from './SkeletonModuleWishlist';

export const SkeletonPageWishlist: FC = () => {
    const isUserLoggedIn = useIsUserLoggedIn();

    if (isUserLoggedIn) {
        return (
            <>
                <SkeletonModuleBreadcrumbs count={2} />

                <SkeletonModuleCustomer>
                    <SkeletonModuleWishlist isInCustomerAccount />
                </SkeletonModuleCustomer>
            </>
        );
    }

    return (
        <>
            <SkeletonModuleBreadcrumbs count={2} />

            <Webline>
                <SkeletonModuleWishlist />
            </Webline>
        </>
    );
};

import { FriendlyPagesTypesKey } from 'types/friendlyUrl';
import { SkeletonEnum } from 'types/skeletons';
import { StateCreator } from 'zustand';

export type PageType = FriendlyPagesTypesKey | `${SkeletonEnum}`;

export type PageLoadingStateSlice = {
    hadClientSideNavigation: boolean;
    isCartHydrated: boolean;
    isPageLoading: boolean;
    shouldFocusPageTitle: boolean;
    titleBeforeShallowNavigation: string | null;
    shallowNavigationAnnouncement: string;
    // Kept outside the contact information page, which unmounts and can be visited again while the order is created
    isOrderBeingCreated: boolean;
    isProductListHydrated: boolean;
    redirectPageType: PageType | undefined;

    updatePageLoadingState: (value: Partial<PageLoadingStateSlice>) => void;
};

export const createPageLoadingStateSlice: StateCreator<PageLoadingStateSlice> = (set) => ({
    hadClientSideNavigation: false,
    isCartHydrated: false,
    isPageLoading: false,
    shouldFocusPageTitle: false,
    titleBeforeShallowNavigation: null,
    shallowNavigationAnnouncement: '',
    isOrderBeingCreated: false,
    isProductListHydrated: false,
    redirectPageType: undefined,

    updatePageLoadingState: (value) => {
        set((s) => ({ ...s, ...value }));
    },
});

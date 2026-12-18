import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { Maybe } from 'graphql/types';
import { StateCreator } from 'zustand';

type CartState = {
    cart: Maybe<TypeCartFragment> | undefined;
    cartLookupUuid: string | null | undefined;
};

export type CartSlice = CartState & {
    setCart: (cart: Maybe<TypeCartFragment>, cartLookupUuid: string | null) => void;
    resetCart: () => void;
};

const defaultCartState: CartState = {
    cart: undefined,
    cartLookupUuid: undefined,
};

export const createCartSlice: StateCreator<CartSlice> = (set) => ({
    ...defaultCartState,

    setCart: (cart, cartLookupUuid) => {
        set({ cart, cartLookupUuid });
    },
    resetCart: () => {
        set(defaultCartState);
    },
});

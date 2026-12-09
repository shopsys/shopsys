import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { Maybe } from 'graphql/types';
import { StateCreator } from 'zustand';

type CartState = {
    cart: Maybe<TypeCartFragment> | undefined;
    loadedCartUuid: string | null | undefined;
};

export type CartSlice = CartState & {
    setCart: (cart: Maybe<TypeCartFragment>, cartUuid: string | null) => void;
    resetCart: () => void;
};

const defaultCartState: CartState = {
    cart: undefined,
    loadedCartUuid: undefined,
};

export const createCartSlice: StateCreator<CartSlice> = (set) => ({
    ...defaultCartState,

    setCart: (cart, cartUuid) => {
        set({ cart, loadedCartUuid: cartUuid });
    },
    resetCart: () => {
        set(defaultCartState);
    },
});

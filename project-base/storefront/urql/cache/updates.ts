import { Cache, UpdatesConfig } from '@urql/exchange-graphcache';
import { TypeLoginMutation, TypeLoginMutationVariables } from 'graphql/requests/auth/mutations/LoginMutation.generated';
import {
    TypeLogoutMutation,
    TypeLogoutMutationVariables,
} from 'graphql/requests/auth/mutations/LogoutMutation.generated';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { TypeAddOrderItemsToCartMutation } from 'graphql/requests/cart/mutations/AddOrderItemsToCartMutation.generated';
import { TypeAddToCartMutation } from 'graphql/requests/cart/mutations/AddToCartMutation.generated';
import { TypeApplyCodeToCartMutation } from 'graphql/requests/cart/mutations/ApplyCodeToCartMutation.generated';
import { TypeChangePaymentInCartMutation } from 'graphql/requests/cart/mutations/ChangePaymentInCartMutation.generated';
import { TypeChangeTransportInCartMutation } from 'graphql/requests/cart/mutations/ChangeTransportInCartMutation.generated';
import {
    TypeGetCartMutation,
    TypeGetCartMutationVariables,
} from 'graphql/requests/cart/mutations/GetCartMutation.generated';
import { TypeRemoveCodeFromCartMutation } from 'graphql/requests/cart/mutations/RemoveCodeFromCartMutation.generated';
import { TypeRemoveFromCartMutation } from 'graphql/requests/cart/mutations/RemoveFromCartMutation.generated';
import { TypeRestoreCartGiftMutation } from 'graphql/requests/cart/mutations/RestoreCartGiftMutation.generated';
import { TypeSetCartItemAdditionalServicesMutation } from 'graphql/requests/cart/mutations/SetCartItemAdditionalServicesMutation.generated';
import {
    TypeCreateDeliveryAddressMutation,
    TypeCreateDeliveryAddressMutationVariables,
} from 'graphql/requests/customer/mutations/CreateDeliveryAddressMutation.generated';
import {
    TypeDeleteDeliveryAddressMutation,
    TypeDeleteDeliveryAddressMutationVariables,
} from 'graphql/requests/customer/mutations/DeleteDeliveryAddressMutation.generated';
import {
    CurrentCustomerUserQueryDocument,
    TypeCurrentCustomerUserQuery,
    TypeCurrentCustomerUserQueryVariables,
} from 'graphql/requests/customer/queries/CurrentCustomerUserQuery.generated';
import {
    TypeCreateOrderMutation,
    TypeCreateOrderMutationVariables,
} from 'graphql/requests/orders/mutations/CreateOrderMutation.generated';
import { TypeProductListSummaryFragment } from 'graphql/requests/productLists/fragments/ProductListSummaryFragment.generated';
import {
    TypeAddProductToListMutation,
    TypeAddProductToListMutationVariables,
} from 'graphql/requests/productLists/mutations/AddProductToListMutation.generated';
import {
    TypeMoveProductInListMutation,
    TypeMoveProductInListMutationVariables,
} from 'graphql/requests/productLists/mutations/MoveProductInListMutation.generated';
import {
    TypeRemoveProductFromListMutation,
    TypeRemoveProductFromListMutationVariables,
} from 'graphql/requests/productLists/mutations/RemoveProductFromListMutation.generated';
import {
    TypeRemoveProductListMutation,
    TypeRemoveProductListMutationVariables,
} from 'graphql/requests/productLists/mutations/RemoveProductListMutation.generated';

import {
    ProductListSummaryQueryDocument,
    TypeProductListSummaryQuery,
    TypeProductListSummaryQueryVariables,
} from 'graphql/requests/productLists/queries/ProductListSummaryQuery.generated';
import {
    TypeRegistrationByOrderMutation,
    TypeRegistrationByOrderMutationVariables,
} from 'graphql/requests/registration/mutations/RegistrationByOrderMutation.generated';
import {
    TypeRegistrationMutation,
    TypeRegistrationMutationVariables,
} from 'graphql/requests/registration/mutations/RegistrationMutation.generated';
import { Maybe, TypeProductListInput } from 'graphql/types';
import { useSessionStore } from 'store/useSessionStore';
import { invalidateFields } from './cacheUtils';

type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };

export const cacheUpdates: UpdatesConfig = {
    Mutation: {
        Login(_result: TypeLoginMutation, _args: TypeLoginMutationVariables, cache) {
            invalidateAuthenticationDependentFields(cache);
        },
        Logout(_result: TypeLogoutMutation, _args: TypeLogoutMutationVariables, cache) {
            invalidateAuthenticationDependentFields(cache);
        },
        Register(_result: TypeRegistrationMutation, _args: TypeRegistrationMutationVariables, cache) {
            invalidateAuthenticationDependentFields(cache);
        },
        RegisterByOrder(
            _result: TypeRegistrationByOrderMutation,
            _args: TypeRegistrationByOrderMutationVariables,
            cache,
        ) {
            invalidateAuthenticationDependentFields(cache);
        },
        DeleteDeliveryAddress(
            result: TypeDeleteDeliveryAddressMutation,
            _args: TypeDeleteDeliveryAddressMutationVariables,
            cache,
        ) {
            manuallyUpdateCurrentCustomerUserDeliveryAddresses(cache, result.DeleteDeliveryAddress);
        },
        CreateOrder(_result: TypeCreateOrderMutation, _args: TypeCreateOrderMutationVariables, cache) {
            invalidateFields(cache, ['currentCustomerUser']);
        },
        CreateDeliveryAddress(
            result: TypeCreateDeliveryAddressMutation,
            _args: TypeCreateDeliveryAddressMutationVariables,
            cache,
        ) {
            manuallyUpdateCurrentCustomerUserDeliveryAddresses(cache, result.CreateDeliveryAddress);
        },
        GetCart(result: TypeGetCartMutation, args: TypeGetCartMutationVariables) {
            updateCartInStore(result.GetCart ?? null, args.input?.cartUuid ?? null);
        },
        AddToCart(result: TypeAddToCartMutation) {
            updateCartInStore(result.AddToCart.cart, result.AddToCart.cart.uuid);
        },
        AddOrderItemsToCart(result: TypeAddOrderItemsToCartMutation) {
            updateCartInStore(result.AddOrderItemsToCart, result.AddOrderItemsToCart.uuid);
        },
        // Because we use dedup on this mutation, if the mutation is cancelled
        // mid-flight, it calls this updater with the resulting object being null,
        // even though it should not happen
        ChangeTransportInCart(result: MakeMaybe<TypeChangeTransportInCartMutation, 'ChangeTransportInCart'>) {
            if (result.ChangeTransportInCart) {
                updateCartInStore(result.ChangeTransportInCart, result.ChangeTransportInCart.uuid);
            }
        },
        // Because we use dedup on this mutation, if the mutation is cancelled
        // mid-flight, it calls this updater with the resulting object being null,
        // even though it should not happen
        ChangePaymentInCart(result: MakeMaybe<TypeChangePaymentInCartMutation, 'ChangePaymentInCart'>) {
            if (result.ChangePaymentInCart) {
                updateCartInStore(result.ChangePaymentInCart, result.ChangePaymentInCart.uuid);
            }
        },
        RemoveFromCart(result: TypeRemoveFromCartMutation) {
            updateCartInStore(result.RemoveFromCart, result.RemoveFromCart.uuid);
        },
        RestoreCartGift(result: TypeRestoreCartGiftMutation) {
            updateCartInStore(result.RestoreCartGift, result.RestoreCartGift.uuid);
        },
        SetCartItemAdditionalServices(result: TypeSetCartItemAdditionalServicesMutation) {
            updateCartInStore(result.SetCartItemAdditionalServices, result.SetCartItemAdditionalServices.uuid);
        },
        ApplyCodeToCart(result: TypeApplyCodeToCartMutation) {
            updateCartInStore(result.ApplyCodeToCart, result.ApplyCodeToCart.uuid);
        },
        RemoveCodeFromCart(result: TypeRemoveCodeFromCartMutation) {
            updateCartInStore(result.RemoveCodeFromCart, result.RemoveCodeFromCart.uuid);
        },
        MoveProductInList(
            result: TypeMoveProductInListMutation,
            args: TypeMoveProductInListMutationVariables,
            cache,
            info,
        ) {
            if (!info.error && result.MoveProductInList) {
                manuallyUpdateProductListQuery(args.input.productListInput, result.MoveProductInList, cache);
            }
        },
        AddProductToList(
            result: TypeAddProductToListMutation,
            args: TypeAddProductToListMutationVariables,
            cache,
            info,
        ) {
            if (info.error || !result.AddProductToList) return;
            manuallyUpdateProductListQuery(args.input.productListInput, result.AddProductToList, cache);
        },
        RemoveProductFromList(
            result: TypeRemoveProductFromListMutation,
            args: TypeRemoveProductFromListMutationVariables,
            cache,
            info,
        ) {
            if (info.error) return;
            manuallyUpdateProductListQuery(args.input.productListInput, result.RemoveProductFromList, cache);
        },
        RemoveProductList(
            _result: TypeRemoveProductListMutation,
            args: TypeRemoveProductListMutationVariables,
            cache,
            info,
        ) {
            if (info.error) return;
            manuallyUpdateProductListQuery(args.input, null, cache);
        },
        ChangePaymentInOrder(_result, _args, cache) {
            invalidateFields(cache, ['order']);
        },
        OrderWithdrawalRequest(_result, _args, cache) {
            invalidateFields(cache, ['order']);
        },
        ConfirmOrderWithdrawalRequest(_result, _args, cache) {
            invalidateFields(cache, ['order']);
        },
        AddNewCustomerUser(_result, _args, cache) {
            invalidateFields(cache, ['customerUsers', 'currentCustomerUser']);
        },
        EditCustomerUserPersonalData(_result, _args, cache) {
            invalidateFields(cache, ['customerUsers', 'currentCustomerUser']);
        },
        RemoveCustomerUser(_result, _args, cache) {
            invalidateFields(cache, ['customerUsers', 'currentCustomerUser']);
        },
        CreateComplaint(_result, _args, cache) {
            invalidateFields(cache, ['complaints', 'order', 'orderItems', 'orderItemsSearch']);
        },
        CreateProductReview(_result, _args, cache) {
            invalidateFields(cache, ['currentCustomerUserProductReviews', 'order']);
        },
    },
};

const invalidateAuthenticationDependentFields = (cache: Cache) => {
    invalidateFields(cache, ['currentCustomerUser']);
    cache.invalidate('ProductPrice');
    useSessionStore.getState().resetCart();
};

const updateCartInStore = (cart: TypeCartFragment | null, cartUuid: string | null) => {
    useSessionStore.getState().setCart(cart, cartUuid);
};

const manuallyUpdateCurrentCustomerUserDeliveryAddresses = (
    cache: Cache,
    deliveryAddresses: NonNullable<TypeCurrentCustomerUserQuery['currentCustomerUser']>['deliveryAddresses'],
) => {
    cache.updateQuery<TypeCurrentCustomerUserQuery, TypeCurrentCustomerUserQueryVariables>(
        { query: CurrentCustomerUserQueryDocument },
        (data) => {
            if (data?.currentCustomerUser === null || data?.currentCustomerUser === undefined) {
                return data;
            }

            const defaultDeliveryAddress =
                deliveryAddresses.find((deliveryAddress) => {
                    return deliveryAddress.uuid === data.currentCustomerUser?.defaultDeliveryAddress?.uuid;
                }) ?? null;

            return {
                ...data,
                currentCustomerUser: {
                    ...data.currentCustomerUser,
                    defaultDeliveryAddress,
                    deliveryAddresses,
                },
            };
        },
    );
};

const manuallyUpdateProductListQuery = (
    input: TypeProductListInput,
    result: TypeProductListSummaryFragment | null,
    cache: Cache,
) => {
    const selectedInput = { type: input.type, uuid: input.uuid ?? null };
    const uuid = result ? (selectedInput.uuid ?? result.uuid) : null;
    // Creating a list links its UUID; deleting it also clears lookup by the current account.
    const inputs = selectedInput.uuid === uuid ? [selectedInput] : [selectedInput, { type: input.type, uuid }];
    for (const queryInput of inputs) {
        cache.updateQuery<TypeProductListSummaryQuery, TypeProductListSummaryQueryVariables>(
            { query: ProductListSummaryQueryDocument, variables: { input: queryInput } },
            () => ({ __typename: 'Query', productList: result }),
        );
    }
};

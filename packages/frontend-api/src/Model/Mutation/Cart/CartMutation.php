<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Mutation\Cart;

use Overblog\GraphQLBundle\Definition\Argument;
use Overblog\GraphQLBundle\Validator\InputValidator;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrontendApiBundle\Model\Cart\AddToCartResult;
use Shopsys\FrontendApiBundle\Model\Cart\CartApiFacade;
use Shopsys\FrontendApiBundle\Model\Cart\CartWatcherFacade;
use Shopsys\FrontendApiBundle\Model\Cart\CartWithModificationsResult;
use Shopsys\FrontendApiBundle\Model\Error\InvalidArgumentUserError;
use Shopsys\FrontendApiBundle\Model\Mutation\AbstractMutation;
use Shopsys\FrontendApiBundle\Model\Order\OrderApiFacade;

class CartMutation extends AbstractMutation
{
    protected const int ADD_PRODUCTS_TO_CART_MAX_ITEMS = 100;

    public function __construct(
        protected readonly CartApiFacade $cartApiFacade,
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly CartWatcherFacade $cartWatcherFacade,
        protected readonly OrderApiFacade $orderApiFacade,
    ) {
    }

    public function addToCartMutation(Argument $argument, InputValidator $validator): AddToCartResult
    {
        $validator->validate();

        $input = $argument['input'];

        $productUuid = $input['productUuid'];
        $quantity = $input['quantity'];
        $cartUuid = $input['cartUuid'];
        $isAbsoluteQuantity = $input['isAbsoluteQuantity'];

        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();

        $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $cartUuid);

        $addProductResult = $this->cartApiFacade->addProductByUuidToCart(
            $productUuid,
            $quantity,
            $isAbsoluteQuantity,
            $cart,
        );

        $cartWithModifications = $this->cartWatcherFacade->getCheckedCartWithModifications($cart);

        return new AddToCartResult($cartWithModifications, $addProductResult);
    }

    public function addProductsToCartMutation(
        Argument $argument,
        InputValidator $validator,
    ): CartWithModificationsResult {
        $input = $argument['input'];

        // overblog drops a Count constraint on a field that also cascades, so the size of the list is checked here
        if (count($input['items']) > static::ADD_PRODUCTS_TO_CART_MAX_ITEMS) {
            throw new InvalidArgumentUserError(
                sprintf('At most %d products can be added to the cart at once.', static::ADD_PRODUCTS_TO_CART_MAX_ITEMS),
            );
        }

        $validator->validate();

        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();

        $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $input['cartUuid']);

        $notAddedProductNames = $this->cartApiFacade->addProductsToCart($input['items'], $cart);

        $cartWithModificationsResult = $this->cartWatcherFacade->getCheckedCartWithModifications($cart);
        $cartWithModificationsResult->addProductNamesNotAddedByMultipleAddition($notAddedProductNames);

        return $cartWithModificationsResult;
    }

    public function removeFromCartMutation(Argument $argument, InputValidator $validator): ?CartWithModificationsResult
    {
        $validator->validate();

        $input = $argument['input'];

        $cartUuid = $input['cartUuid'];
        $cartItemUuid = $input['cartItemUuid'];

        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();

        $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $cartUuid);

        $cart = $this->cartApiFacade->removeItemByUuidFromCart(
            $cartItemUuid,
            $cart,
        );

        return $this->cartWatcherFacade->getCheckedCartWithModifications($cart);
    }

    public function restoreCartGiftMutation(Argument $argument, InputValidator $validator): CartWithModificationsResult
    {
        $validator->validate();

        $input = $argument['input'];
        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();
        $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $input['cartUuid']);

        $this->cartApiFacade->restoreProductGiftToCart($input['giftProductUuid'], $input['mainProductUuid'], $cart);

        return $this->cartWatcherFacade->getCheckedCartWithModifications($cart);
    }

    public function setCartItemAdditionalServicesMutation(
        Argument $argument,
        InputValidator $validator,
    ): CartWithModificationsResult {
        $validator->validate();

        $input = $argument['input'];

        $cartUuid = $input['cartUuid'];
        $cartItemUuid = $input['cartItemUuid'];
        $additionalServiceUuids = $input['additionalServiceUuids'];

        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();

        $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $cartUuid);

        $cart = $this->cartApiFacade->setCartItemAdditionalServicesByUuid(
            $cartItemUuid,
            $additionalServiceUuids,
            $cart,
        );

        return $this->cartWatcherFacade->getCheckedCartWithModifications($cart);
    }

    public function addOrderItemsToCartMutation(
        Argument $argument,
        InputValidator $validator,
    ): CartWithModificationsResult {
        $validator->validate();

        $input = $argument['input'];
        $orderUuid = $input['orderUuid'];
        $cartUuid = $input['cartUuid'];
        $shouldMerge = $input['shouldMerge'];

        $order = $this->orderApiFacade->getAuthorizedOrder($orderUuid, $input['orderUrlHash']);

        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();

        $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $cartUuid);

        if (!$shouldMerge) {
            $this->cartApiFacade->deleteCart($cart);
            $cart = $this->cartApiFacade->getCartCreateIfNotExists($customerUser, $cartUuid);
        }

        $notAddedProductNames = $this->cartApiFacade->addOrderItemsToCart($order, $cart);

        $cartWithModificationsResult = $this->cartWatcherFacade->getCheckedCartWithModifications($cart);
        $cartWithModificationsResult->addProductNamesNotAddedByMultipleAddition($notAddedProductNames);

        return $cartWithModificationsResult;
    }
}

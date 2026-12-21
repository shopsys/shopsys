<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Cart;

use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Component\Cache\InMemoryCache;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Cart\AddProductResult;
use Shopsys\FrameworkBundle\Model\Cart\Cart;
use Shopsys\FrameworkBundle\Model\Cart\CartFacade;
use Shopsys\FrameworkBundle\Model\Cart\CartFactory;
use Shopsys\FrameworkBundle\Model\Cart\Exception\InvalidCartItemException;
use Shopsys\FrameworkBundle\Model\Cart\Exception\InvalidQuantityException;
use Shopsys\FrameworkBundle\Model\Cart\Item\CartItemTypeEnum;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUserIdentifierFactory;
use Shopsys\FrameworkBundle\Model\Order\Order;
use Shopsys\FrameworkBundle\Model\Product\Exception\ProductNotFoundException;
use Shopsys\FrontendApiBundle\Model\AdditionalService\AdditionalServiceApiFacade;
use Shopsys\FrontendApiBundle\Model\Cart\Exception\InvalidAdditionalServiceUserError;
use Shopsys\FrontendApiBundle\Model\Cart\Exception\InvalidCartItemUserError;
use Shopsys\FrontendApiBundle\Model\Cart\Exception\UnavailableCartUserError;
use Shopsys\FrontendApiBundle\Model\Product\ProductFacade;
use Shopsys\FrontendApiBundle\Model\Resolver\Products\Exception\ProductNotFoundUserError;

class CartApiFacade
{
    protected const string CART_CACHE_NAMESPACE = 'cartApiFacadeCartByCustomerUserAndCartUuid';

    public function __construct(
        protected readonly CartFacade $cartFacade,
        protected readonly CustomerUserIdentifierFactory $customerUserIdentifierFactory,
        protected readonly CartFactory $cartFactory,
        protected readonly ProductFacade $productFacade,
        protected readonly Domain $domain,
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly AdditionalServiceApiFacade $additionalServiceApiFacade,
        protected readonly InMemoryCache $inMemoryCache,
        protected readonly EntityManagerInterface $em,
    ) {
    }

    public function findCart(?CustomerUser $customerUser, ?string $cartUuid): ?Cart
    {
        $this->assertFilledCustomerUserOrUuid($customerUser, $cartUuid);

        if ($customerUser !== null) {
            $customerUserIdentifier = $this->customerUserIdentifierFactory->getByCustomerUser($customerUser);

            return $this->cartFacade->findCartByCustomerUserIdentifier($customerUserIdentifier);
        }

        return $this->getCartByUuid($cartUuid);
    }

    protected function assertFilledCustomerUserOrUuid(?CustomerUser $customerUser, ?string $cartUuid): void
    {
        if ($customerUser === null && $cartUuid === null) {
            throw new UnavailableCartUserError('Either cart UUID has to be provided, or the user has to be logged in.');
        }
    }

    public function getCartByUuid(string $cartUuid): Cart
    {
        $cart = $this->cartFacade->findCartByCartIdentifier($cartUuid);

        if ($cart === null) {
            $cartIdentifier = $this->customerUserIdentifierFactory->getOnlyWithCartIdentifier($cartUuid);
            $cart = $this->cartFactory->create($cartIdentifier);
        }

        return $cart;
    }

    public function getCartCreateIfNotExists(?CustomerUser $customerUser, ?string $cartUuid): Cart
    {
        $cacheKeyParts = [$customerUser?->getId() ?? 'anonymous', $cartUuid ?? 'currentCustomerCart'];

        if ($this->inMemoryCache->hasItem(static::CART_CACHE_NAMESPACE, ...$cacheKeyParts)) {
            $cart = $this->inMemoryCache->getItem(static::CART_CACHE_NAMESPACE, ...$cacheKeyParts);

            if ($this->em->contains($cart)) {
                return $cart;
            }
        }

        $cart = $this->resolveCartCreateIfNotExists($customerUser, $cartUuid);
        $this->inMemoryCache->save(static::CART_CACHE_NAMESPACE, $cart, ...$cacheKeyParts);

        return $cart;
    }

    protected function resolveCartCreateIfNotExists(?CustomerUser $customerUser, ?string $cartUuid): Cart
    {
        if ($customerUser === null && $cartUuid !== null) {
            $cart = $this->getCartByUuid($cartUuid);

            if ($cart->getCustomerUser() === null) {
                return $cart;
            }
        }

        if ($customerUser !== null) {
            $customerUserIdentifier = $this->customerUserIdentifierFactory->getByCustomerUser($customerUser);
        } else {
            $customerUserIdentifier = $this->customerUserIdentifierFactory->getOnlyWithCartIdentifier($cartUuid);
        }

        return $this->cartFacade->getCartByCustomerUserIdentifierCreateIfNotExists($customerUserIdentifier);
    }

    public function deleteCart(Cart $cart): void
    {
        $this->cartFacade->deleteCart($cart);
    }

    public function addProductByUuidToCart(
        string $productUuid,
        int $quantity,
        bool $isAbsoluteQuantity,
        Cart $cart,
    ): AddProductResult {
        try {
            $product = $this->productFacade->getSellableByUuid(
                $productUuid,
                $this->domain->getId(),
                $this->currentCustomerUser->getPricingGroup(),
            );

            return $this->cartFacade->addProductToExistingCart($product, $quantity, $cart, $isAbsoluteQuantity);
        } catch (ProductNotFoundUserError|InvalidQuantityException) {
            throw new InvalidCartItemUserError(sprintf('Product with UUID "%s" is not available', $productUuid));
        }
    }

    /**
     * @return string[] names of the order items that were not added, including those whose product is no longer visible
     */
    public function addOrderItemsToCart(Order $order, Cart $cart): array
    {
        $notAddedProductNames = [];

        // products that are deleted or not visible are not in Elasticsearch, so they are reported by the name from the order
        foreach ($order->getProductItems() as $orderItem) {
            $product = $orderItem->getProduct();

            if ($product === null) {
                $notAddedProductNames[] = $orderItem->getName();

                continue;
            }

            try {
                $this->addProductByUuidToCart($product->getUuid(), $orderItem->getQuantity(), false, $cart);
            } catch (InvalidCartItemUserError) {
                $notAddedProductNames[] = $orderItem->getName();
            }
        }

        return $notAddedProductNames;
    }

    /**
     * @param array<int, array{productUuid: string, quantity: int, isAbsoluteQuantity: bool|null}> $productsToAdd
     * @return string[] names of the visible products that could not be added
     */
    public function addProductsToCart(array $productsToAdd, Cart $cart): array
    {
        $notAddedProductNames = [];

        foreach ($productsToAdd as $productToAdd) {
            try {
                $this->addProductByUuidToCart(
                    $productToAdd['productUuid'],
                    $productToAdd['quantity'],
                    $productToAdd['isAbsoluteQuantity'] ?? false,
                    $cart,
                );
            } catch (InvalidCartItemUserError) {
                $notAddedProductName = $this->findVisibleProductName($productToAdd['productUuid']);

                if ($notAddedProductName !== null) {
                    $notAddedProductNames[] = $notAddedProductName;
                }
            }
        }

        return $notAddedProductNames;
    }

    /**
     * A product that is not visible is treated as unknown, so the caller cannot learn the name of a hidden product from its UUID
     */
    protected function findVisibleProductName(string $productUuid): ?string
    {
        try {
            $product = $this->productFacade->getVisibleByUuid(
                $productUuid,
                $this->domain->getId(),
                $this->currentCustomerUser->getPricingGroup(),
            );
        } catch (ProductNotFoundException) {
            return null;
        }

        return $product->getFullName($this->domain->getLocale());
    }

    public function restoreProductGiftToCart(
        string $giftProductUuid,
        string $mainProductUuid,
        Cart $cart,
    ): void {
        foreach ($cart->getRemovedProductGifts() as $removedGift) {
            if ($removedGift->getGiftProduct()->getUuid() === $giftProductUuid
                && $removedGift->getMainProduct()->getUuid() === $mainProductUuid
            ) {
                $cart->restoreProductGift($removedGift);

                return;
            }
        }

        throw new InvalidCartItemUserError('The removed gift is not in this cart.');
    }

    public function removeItemByUuidFromCart(string $cartItemUuid, Cart $cart): Cart
    {
        try {
            return $this->cartFacade->removeItemFromExistingCartByUuid($cartItemUuid, $cart);
        } catch (InvalidCartItemException $e) {
            throw new InvalidCartItemUserError($e->getMessage());
        }
    }

    /**
     * @param string[] $additionalServiceUuids
     */
    public function setCartItemAdditionalServicesByUuid(
        string $cartItemUuid,
        array $additionalServiceUuids,
        Cart $cart,
    ): Cart {
        try {
            $cartItem = $cart->getItemByUuid($cartItemUuid);
            $product = $cartItem->getProduct();
        } catch (InvalidCartItemException | ProductNotFoundException $e) {
            throw new InvalidCartItemUserError($e->getMessage());
        }

        if ($cartItem->getType() !== CartItemTypeEnum::TYPE_PRODUCT) {
            throw new InvalidCartItemUserError('Only product cart items can have additional services set.');
        }

        $additionalServices = $this->additionalServiceApiFacade->getEnabledByProductAndUuids(
            $product,
            $additionalServiceUuids,
        );

        if (count($additionalServices) !== count(array_unique($additionalServiceUuids))) {
            throw new InvalidAdditionalServiceUserError(
                'Some of the provided additional services are not available for the product in the cart.',
            );
        }

        return $this->cartFacade->setItemAdditionalServicesInExistingCartByUuid(
            $cartItemUuid,
            $additionalServices,
            $cart,
        );
    }
}

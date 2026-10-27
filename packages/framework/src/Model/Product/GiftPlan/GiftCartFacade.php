<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Product\GiftPlan;

use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Model\Cart\Cart;
use Shopsys\FrameworkBundle\Model\Cart\Item\CartItem;
use Shopsys\FrameworkBundle\Model\Cart\Item\CartItemFactory;
use Shopsys\FrameworkBundle\Model\Cart\Item\CartItemTypeEnum;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrameworkBundle\Model\Pricing\Group\PricingGroup;
use Shopsys\FrameworkBundle\Model\Product\Availability\ProductAvailabilityFacade;
use Shopsys\FrameworkBundle\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\Product\ProductTypeEnum;
use Shopsys\FrameworkBundle\Model\Product\ProductVisibilityFacade;

class GiftCartFacade
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
        protected readonly CartItemFactory $cartItemFactory,
        protected readonly GiftPlanFacade $giftPlanFacade,
        protected readonly GiftPlanSettingFacade $giftPlanSettingFacade,
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly ProductVisibilityFacade $productVisibilityFacade,
        protected readonly ProductAvailabilityFacade $productAvailabilityFacade,
    ) {
    }

    public function refreshProductGiftsInCart(Cart $cart, int $domainId): void
    {
        $giftCartItemSetupList = $this->getGiftCartItemSetupListByCart($cart, $domainId);
        $availableGiftCartItemSetupList = $this->getAvailableGiftCartItemSetupList($cart, $giftCartItemSetupList, $domainId);

        $this->applyGiftCartItemSetupListToCart($cart, $availableGiftCartItemSetupList, $domainId);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftCartItemSetup[] $giftCartItemSetupList
     * @return \Shopsys\FrameworkBundle\Model\Cart\Item\CartItem[] gift items that match the setups, either updated or newly added
     */
    protected function applyGiftCartItemSetupListToCart(Cart $cart, array $giftCartItemSetupList, int $domainId): array
    {
        $matchingGiftCartItems = [];

        foreach ($giftCartItemSetupList as $giftCartItemSetup) {
            $giftProduct = $giftCartItemSetup->giftProduct;

            $giftQuantity = $giftCartItemSetup->quantity;

            $parentItem = $cart->findProductCartItem($giftCartItemSetup->mainProduct);

            if ($parentItem === null) {
                continue;
            }

            $giftCartItem = $cart->findRelatedItemByProduct($parentItem, $giftProduct, CartItemTypeEnum::TYPE_PRODUCT_GIFT);

            if ($giftCartItem) {
                if ($giftCartItem->getQuantity() !== $giftQuantity) {
                    $giftCartItem->changeQuantity($giftQuantity);
                    $giftCartItem->setAddedAtToNow();
                }

                $matchingGiftCartItems[] = $giftCartItem;

                continue;
            }

            $giftPrice = $this->giftPlanSettingFacade->calculateBaseGiftPrice($domainId, $giftProduct->getVatForDomain($domainId));
            $newCartItem = $this->cartItemFactory->create($cart, $giftProduct, $giftQuantity, $giftPrice, CartItemTypeEnum::TYPE_PRODUCT_GIFT);
            $parentItem->addRelatedItem($newCartItem);
            $cart->addItem($newCartItem);
            $this->em->persist($newCartItem);
            $this->em->flush();
            $matchingGiftCartItems[] = $newCartItem;
        }

        return $matchingGiftCartItems;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftCartItemSetup[]
     */
    protected function getGiftCartItemSetupListByCart(Cart $cart, int $domainId): array
    {
        /** @var \Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftCartItemSetup[] $giftsSetup */
        $giftsSetup = [];
        $pricingGroup = $this->currentCustomerUser->getPricingGroup();

        $mainProducts = array_map(fn (CartItem $cartItem) => $cartItem->getProduct(), $cart->getProductCartItems());
        $giftProductsIndexedByMainProductIds = $this->giftPlanFacade->findActiveGiftProductsByMainProducts($mainProducts, $domainId);

        foreach ($cart->getProductCartItems() as $item) {
            $giftProducts = $giftProductsIndexedByMainProductIds[$item->getProduct()->getId()] ?? [];

            foreach ($giftProducts as $giftProduct) {
                if (!$this->isGiftProductSellable($giftProduct, $pricingGroup, $item->getQuantity(), $domainId)) {
                    continue;
                }

                $giftsSetup[] = new GiftCartItemSetup($item->getProduct(), $giftProduct, $item->getQuantity());
            }
        }

        return $giftsSetup;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftCartItemSetup[] $giftCartItemSetupList
     * @return \Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftCartItemSetup[]
     */
    protected function getAvailableGiftCartItemSetupList(
        Cart $cart,
        array $giftCartItemSetupList,
        int $domainId,
    ): array {
        $setupsWithGiftCartItem = [];
        $setupsWithoutGiftCartItem = [];

        // Existing gifts keep priority over newly added or restored pairs when stock is limited.
        foreach ($giftCartItemSetupList as $setup) {
            if ($this->findGiftCartItem($cart, $setup) !== null) {
                $setupsWithGiftCartItem[] = $setup;
            } else {
                $setupsWithoutGiftCartItem[] = $setup;
            }
        }

        /** @var \Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftCartItemSetup[] $prioritizedSetups */
        $prioritizedSetups = [...$setupsWithGiftCartItem, ...$setupsWithoutGiftCartItem];
        $allocatedQuantities = $this->getPurchasedProductQuantities($cart);
        $availableSetups = [];

        foreach ($prioritizedSetups as $setup) {
            $giftProduct = $setup->giftProduct;

            if ($cart->isProductGiftRemoved($setup->mainProduct, $giftProduct)) {
                continue;
            }

            $allocatedQuantity = $allocatedQuantities[$giftProduct->getId()] ?? 0;
            $quantity = $this->getAvailableGiftQuantity($giftProduct, $allocatedQuantity + $setup->quantity, $domainId) - $allocatedQuantity;

            if ($quantity <= 0) {
                continue;
            }

            $availableSetups[] = new GiftCartItemSetup($setup->mainProduct, $giftProduct, $quantity);
            $allocatedQuantities[$giftProduct->getId()] = $allocatedQuantity + $quantity;
        }

        return $availableSetups;
    }

    /**
     * @return array<int, int>
     */
    protected function getPurchasedProductQuantities(Cart $cart): array
    {
        $quantities = [];

        foreach ($cart->getProductCartItems() as $item) {
            $productId = $item->getProduct()->getId();
            $quantities[$productId] = ($quantities[$productId] ?? 0) + $item->getQuantity();
        }

        return $quantities;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Cart\CartRemovedProductGift[]
     */
    public function getRestorableRemovedProductGifts(Cart $cart, int $domainId): array
    {
        if (!$cart->hasRemovedProductGifts()) {
            return [];
        }

        $mainProductIds = array_map(fn (CartItem $cartItem) => $cartItem->getProduct()->getId(), $cart->getProductCartItems());
        $giftProductIdsByMainProductId = $this->giftPlanFacade->findActiveGiftProductIdsByMainProductIds($mainProductIds, $domainId);
        $pricingGroup = $this->currentCustomerUser->getPricingGroup();
        $restorableGifts = [];

        foreach ($cart->getRemovedProductGifts() as $removedGift) {
            $mainProduct = $removedGift->getMainProduct();
            $giftProduct = $removedGift->getGiftProduct();
            $mainItem = $cart->findProductCartItem($mainProduct);
            $giftProductIds = $giftProductIdsByMainProductId[$mainProduct->getId()] ?? [];

            if ($mainItem !== null
                && in_array($giftProduct->getId(), $giftProductIds, true)
                && $this->isGiftProductSellable($giftProduct, $pricingGroup, $mainItem->getQuantity(), $domainId)
            ) {
                $restorableGifts[] = $removedGift;
            }
        }

        return $restorableGifts;
    }

    public function isGiftProductSellable(
        Product $product,
        PricingGroup $pricingGroup,
        int $quantity,
        int $domainId,
    ): bool {
        return $this->getSellableGiftProductIds([$product], $pricingGroup, $quantity, $domainId) !== [];
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\Product[] $giftProducts
     * @return int[]
     */
    public function getSellableGiftProductIds(
        array $giftProducts,
        PricingGroup $pricingGroup,
        int $quantity,
        int $domainId,
    ): array {
        $orderableGiftProducts = array_filter(
            $giftProducts,
            static fn (Product $giftProduct): bool => $giftProduct->getProductType() !== ProductTypeEnum::TYPE_INQUIRY,
        );
        $giftProductsOnStock = $this->getGiftProductsOnStock($orderableGiftProducts, $quantity, $domainId);

        if ($giftProductsOnStock === []) {
            return [];
        }

        if (count($giftProductsOnStock) > 1) {
            $this->productVisibilityFacade->preloadProductVisibilitiesByProductIds(
                array_map(static fn (Product $giftProduct): int => $giftProduct->getId(), $giftProductsOnStock),
                $pricingGroup,
                $domainId,
            );
        }

        $sellableGiftProductIds = [];

        foreach ($giftProductsOnStock as $giftProduct) {
            $productVisibility = $this->productVisibilityFacade->getProductVisibility($giftProduct, $pricingGroup, $domainId);

            if ($productVisibility->isVisible() && !$giftProduct->isCalculatedSellingDenied($domainId)) {
                $sellableGiftProductIds[] = $giftProduct->getId();
            }
        }

        return $sellableGiftProductIds;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\Product[] $giftProducts
     * @return \Shopsys\FrameworkBundle\Model\Product\Product[]
     */
    protected function getGiftProductsOnStock(array $giftProducts, int $quantity, int $domainId): array
    {
        $giftProductsWithLimitedStock = array_values(array_filter(
            $giftProducts,
            static fn (Product $giftProduct): bool => !$giftProduct->isAllowedNegativeStock(),
        ));
        $notOnStockQuantitiesIndexedByProductId = $this->productAvailabilityFacade->getNotOnStockQuantitiesIndexedByProductId(
            $giftProductsWithLimitedStock,
            $domainId,
            $quantity,
        );

        return array_values(array_filter(
            $giftProducts,
            static function (Product $giftProduct) use ($notOnStockQuantitiesIndexedByProductId, $quantity): bool {
                $notOnStockQuantity = $notOnStockQuantitiesIndexedByProductId[$giftProduct->getId()] ?? 0;

                return $notOnStockQuantity <= 0 || $quantity - $notOnStockQuantity > 0;
            },
        ));
    }

    protected function getAvailableGiftQuantity(Product $giftProduct, int $quantity, int $domainId): int
    {
        if ($giftProduct->isAllowedNegativeStock()) {
            return $quantity;
        }

        $notOnStockQuantity = $this->productAvailabilityFacade->getNotOnStockQuantity($giftProduct, $domainId, $quantity) ?? 0;

        return $quantity - $notOnStockQuantity;
    }

    protected function findGiftCartItem(Cart $cart, GiftCartItemSetup $giftCartItemSetup): ?CartItem
    {
        $parentItem = $cart->findProductCartItem($giftCartItemSetup->mainProduct);

        return $parentItem !== null
            ? $cart->findRelatedItemByProduct($parentItem, $giftCartItemSetup->giftProduct, CartItemTypeEnum::TYPE_PRODUCT_GIFT)
            : null;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Cart\Item\CartItem[]
     */
    public function refreshProductGiftCartItemsAndGetInvalidItems(Cart $cart, int $domainId): array
    {
        $giftCartItemSetupList = $this->getGiftCartItemSetupListByCart($cart, $domainId);
        $availableGiftCartItemSetupList = $this->getAvailableGiftCartItemSetupList($cart, $giftCartItemSetupList, $domainId);
        $matchingGiftCartItems = $this->applyGiftCartItemSetupListToCart($cart, $availableGiftCartItemSetupList, $domainId);

        return array_values(array_filter(
            $cart->getProductGiftCartItems(),
            static fn (CartItem $item) => !in_array($item, $matchingGiftCartItems, true),
        ));
    }
}

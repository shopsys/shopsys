<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Order\Item;

use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\ORM\Mapping as ORM;
use Ramsey\Uuid\Uuid;
use Shopsys\FrameworkBundle\Component\EntityLog\Attribute\EntityLogIdentify;
use Shopsys\FrameworkBundle\Component\EntityLog\Attribute\LoggableChild;
use Shopsys\FrameworkBundle\Component\EntityLog\Attribute\LoggableParentProperty;
use Shopsys\FrameworkBundle\Model\AdditionalService\AdditionalService;
use Shopsys\FrameworkBundle\Model\Order\Item\Exception\MainVariantCannotBeOrderedException;
use Shopsys\FrameworkBundle\Model\Order\Item\Exception\OrderItemHasOnlyOneTotalPriceException;
use Shopsys\FrameworkBundle\Model\Order\Item\Exception\WrongItemTypeException;
use Shopsys\FrameworkBundle\Model\Order\Order;
use Shopsys\FrameworkBundle\Model\Payment\Payment;
use Shopsys\FrameworkBundle\Model\Pricing\Price;
use Shopsys\FrameworkBundle\Model\Pricing\PriceInterface;
use Shopsys\FrameworkBundle\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\Transport\Transport;
use Shopsys\McpAttributes\Attribute\AsMcpColumn;
use Shopsys\McpAttributes\Attribute\AsMcpTable;

#[AsMcpTable]
#[LoggableChild]
#[ORM\Table(name: 'order_items')]
#[ORM\Entity]
class OrderItem
{
    /**
     * @var int|null
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'integer')]
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    protected $id;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'guid', unique: true)]
    protected $uuid;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string')]
    protected $type;

    /**
     * @var \Shopsys\FrameworkBundle\Model\Order\Order
     */
    #[AsMcpColumn]
    #[LoggableParentProperty]
    #[ORM\JoinColumn(name: 'order_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    #[ORM\ManyToOne(targetEntity: Order::class, inversedBy: 'items')]
    protected $order;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'text')]
    protected $name;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Money\Money
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'money', precision: 20, scale: 6)]
    protected $unitPriceWithoutVat;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Money\Money
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'money', precision: 20, scale: 6)]
    protected $unitPriceWithVat;

    /**
     * This property can be used when order item has prices that differ from current price calculation implementation.
     * Otherwise, it should be set to NULL (which means it will be calculated automatically).
     *
     * @var \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'money', precision: 20, scale: 6, nullable: true)]
    protected $totalPriceWithoutVat;

    /**
     * This property can be used when order item has prices that differ from current price calculation implementation.
     * Otherwise, it should be set to NULL (which means it will be calculated automatically).
     *
     * @var \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'money', precision: 20, scale: 6, nullable: true)]
    protected $totalPriceWithVat;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'money', precision: 20, scale: 6, nullable: true)]
    protected $totalPriceBeforeDiscountWithVat;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'money', precision: 20, scale: 6, nullable: true)]
    protected $totalPriceBeforeDiscountWithoutVat;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'money', precision: 20, scale: 6, nullable: true)]
    protected $checkoutTotalPriceWithVat;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'money', precision: 20, scale: 6, nullable: true)]
    protected $checkoutTotalPriceWithoutVat;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'decimal', precision: 20, scale: 6)]
    protected $vatPercent {
        set {
            $this->vatPercent = (string)BigDecimal::of($value)->toScale(6, RoundingMode::HALF_UP);
        }
    }

    /**
     * @var int
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'integer')]
    protected $quantity;

    /**
     * @var string|null
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: 10, nullable: true)]
    protected $unitName;

    /**
     * @var string|null
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    protected $catnum;

    /**
     * @var \Shopsys\FrameworkBundle\Model\Transport\Transport|null
     */
    #[AsMcpColumn]
    #[ORM\JoinColumn(nullable: true)]
    #[ORM\ManyToOne(targetEntity: Transport::class)]
    protected $transport {
        set {
            $this->checkTypeTransport();
            $this->transport = $value;
        }
    }

    /**
     * @var \Shopsys\FrameworkBundle\Model\Payment\Payment|null
     */
    #[AsMcpColumn]
    #[ORM\JoinColumn(nullable: true)]
    #[ORM\ManyToOne(targetEntity: Payment::class)]
    protected $payment {
        set {
            $this->checkTypePayment();
            $this->payment = $value;
        }
    }

    /**
     * @var \Shopsys\FrameworkBundle\Model\Product\Product|null
     */
    #[AsMcpColumn]
    #[ORM\JoinColumn(nullable: true, name: 'product_id', referencedColumnName: 'id', onDelete: 'SET NULL')]
    #[ORM\ManyToOne(targetEntity: Product::class)]
    protected $product {
        set {
            $this->checkTypeProductOrProductGift();

            if ($value !== null && $value->isMainVariant()) {
                throw new MainVariantCannotBeOrderedException();
            }

            $this->product = $value;
        }
    }

    /**
     * @var \Shopsys\FrameworkBundle\Model\AdditionalService\AdditionalService|null
     */
    #[AsMcpColumn]
    #[ORM\JoinColumn(nullable: true, name: 'additional_service_id', referencedColumnName: 'id', onDelete: 'SET NULL')]
    #[ORM\ManyToOne(targetEntity: AdditionalService::class)]
    protected $additionalService;

    /**
     * @var \Doctrine\Common\Collections\Collection<int, \Shopsys\FrameworkBundle\Model\Order\Item\OrderItem>
     */
    #[AsMcpColumn]
    #[ORM\JoinTable(name: 'order_item_relations')]
    #[ORM\JoinColumn(name: 'order_item_id', referencedColumnName: 'id')]
    #[ORM\InverseJoinColumn(name: 'related_item_id', referencedColumnName: 'id')]
    #[ORM\ManyToMany(targetEntity: self::class)]
    protected $relatedItems;

    public function __construct(
        Order $order,
        string $name,
        PriceInterface $price,
        string $vatPercent,
        int $quantity,
        string $type,
        ?string $unitName,
        ?string $catnum,
    ) {
        $this->uuid = Uuid::uuid4()->toString();
        $this->order = $order; // Must be One-To-Many Bidirectional because of unnecessary join table
        $this->name = $name;
        $this->unitPriceWithoutVat = $price->getPriceWithoutVat();
        $this->unitPriceWithVat = $price->getPriceWithVat();
        $this->vatPercent = $vatPercent;
        $this->quantity = $quantity;
        $this->type = $type;
        $this->unitName = $unitName;
        $this->catnum = $catnum;
        $this->order->addItem($this); // call after setting attrs for recalc total price
        $this->relatedItems = new ArrayCollection();
    }

    /**
     * @return int|null
     */
    public function getId()
    {
        return $this->id;
    }

    /**
     * @return string
     */
    public function getUuid()
    {
        return $this->uuid;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Order\Order
     */
    public function getOrder()
    {
        return $this->order;
    }

    /**
     * @return string
     */
    #[EntityLogIdentify]
    public function getName()
    {
        return $this->name;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\Money\Money
     */
    public function getUnitPriceWithoutVat()
    {
        return $this->unitPriceWithoutVat;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\Money\Money
     */
    public function getUnitPriceWithVat()
    {
        return $this->unitPriceWithVat;
    }

    public function getPrice(): PriceInterface
    {
        return new Price($this->unitPriceWithoutVat, $this->unitPriceWithVat);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\Money\Money|null
     */
    public function getTotalPriceWithoutVat()
    {
        return $this->hasForcedTotalPrice() ? $this->totalPriceWithoutVat : null;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\Money\Money
     */
    public function getTotalPriceWithVat()
    {
        return $this->hasForcedTotalPrice() ? $this->totalPriceWithVat : $this->unitPriceWithVat->multiply(
            $this->quantity,
        );
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Pricing\PriceInterface|null
     */
    public function getTotalPriceBeforeDiscount()
    {
        if ($this->totalPriceBeforeDiscountWithVat === null) {
            return null;
        }

        return new Price($this->totalPriceBeforeDiscountWithoutVat, $this->totalPriceBeforeDiscountWithVat);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Pricing\PriceInterface|null $price
     */
    public function setTotalPriceBeforeDiscount($price): void
    {
        $this->totalPriceBeforeDiscountWithVat = $price?->getPriceWithVat();
        $this->totalPriceBeforeDiscountWithoutVat = $price?->getPriceWithoutVat();
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Pricing\PriceInterface|null
     */
    public function getCheckoutTotalPrice()
    {
        if ($this->checkoutTotalPriceWithVat === null) {
            return null;
        }

        return new Price($this->checkoutTotalPriceWithoutVat, $this->checkoutTotalPriceWithVat);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Pricing\PriceInterface|null $price
     */
    public function setCheckoutTotalPrice($price): void
    {
        $this->checkoutTotalPriceWithVat = $price?->getPriceWithVat();
        $this->checkoutTotalPriceWithoutVat = $price?->getPriceWithoutVat();
    }

    /**
     * The total price property can be used when order item has prices that differ from current price calculation implementation.
     * Otherwise, it should be set to NULL (which means it will be calculated automatically).
     */
    public function setTotalPrice(?PriceInterface $totalPrice): void
    {
        $this->totalPriceWithVat = $totalPrice?->getPriceWithVat();
        $this->totalPriceWithoutVat = $totalPrice?->getPriceWithoutVat();
    }

    public function hasForcedTotalPrice(): bool
    {
        if ($this->totalPriceWithVat === null xor $this->totalPriceWithoutVat === null) {
            throw new OrderItemHasOnlyOneTotalPriceException($this->totalPriceWithVat, $this->totalPriceWithoutVat);
        }

        return $this->totalPriceWithoutVat !== null && $this->totalPriceWithVat !== null;
    }

    /**
     * @return string
     */
    public function getVatPercent()
    {
        return $this->vatPercent;
    }

    /**
     * @return int
     */
    public function getQuantity()
    {
        return $this->quantity;
    }

    /**
     * @return string|null
     */
    public function getUnitName()
    {
        return $this->unitName;
    }

    /**
     * @return string|null
     */
    public function getCatnum()
    {
        return $this->catnum;
    }

    public function edit(OrderItemData $orderItemData): void
    {
        if ($this->quantity !== $orderItemData->quantity
            || !$this->getPrice()->equals($orderItemData->getUnitPrice())
            || !BigDecimal::of($this->vatPercent)->isEqualTo($orderItemData->vatPercent)
            || $this->hasForcedTotalPrice() === $orderItemData->usePriceCalculation
            || ($this->hasForcedTotalPrice() && (!$this->totalPriceWithVat->equals($orderItemData->totalPriceWithVat)
                || !$this->totalPriceWithoutVat->equals($orderItemData->totalPriceWithoutVat)))
        ) {
            $this->setTotalPriceBeforeDiscount(null);
            $this->setCheckoutTotalPrice(null);
        }

        $this->name = $orderItemData->name;
        $this->unitPriceWithoutVat = $orderItemData->unitPriceWithoutVat;
        $this->unitPriceWithVat = $orderItemData->unitPriceWithVat;

        if ($orderItemData->usePriceCalculation) {
            $this->setTotalPrice(null);
        } else {
            $this->setTotalPrice(new Price($orderItemData->totalPriceWithoutVat, $orderItemData->totalPriceWithVat));
        }

        $this->vatPercent = $orderItemData->vatPercent;
        $this->quantity = $orderItemData->quantity;
        $this->unitName = $orderItemData->unitName;
        $this->catnum = $orderItemData->catnum;

        if ($this->isTypeTransport()) {
            $this->transport = $orderItemData->transport;
        }

        if ($this->isTypePayment()) {
            $this->payment = $orderItemData->payment;
        }
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Transport\Transport $transport
     */
    public function setTransport($transport): void
    {
        $this->transport = $transport;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Transport\Transport
     */
    public function getTransport()
    {
        $this->checkTypeTransport();

        return $this->transport;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Payment\Payment $payment
     */
    public function setPayment($payment): void
    {
        $this->payment = $payment;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Payment\Payment
     */
    public function getPayment()
    {
        $this->checkTypePayment();

        return $this->payment;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Product\Product|null
     */
    public function getProduct()
    {
        $this->checkTypeProduct();

        return $this->product;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Product\Product|null
     */
    public function getProductGift()
    {
        $this->checkTypeProductGift();

        return $this->product;
    }

    /**
     * @return bool
     */
    public function isTypeProductAndHasProduct()
    {
        return $this->isTypeProduct() && $this->product !== null;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\AdditionalService\AdditionalService|null
     */
    public function getAdditionalService()
    {
        $this->checkTypeAdditionalService();

        return $this->additionalService;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\AdditionalService\AdditionalService|null $additionalService
     */
    public function setAdditionalService($additionalService): void
    {
        $this->checkTypeAdditionalService();

        $this->additionalService = $additionalService;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\Product|null $product
     */
    public function setProduct($product): void
    {
        $this->checkTypeProduct();
        $this->product = $product;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\Product|null $productGift
     */
    public function setProductGift($productGift): void
    {
        $this->checkTypeProductGift();
        $this->product = $productGift;
    }

    public function isType(string $type): bool
    {
        return $this->type === $type;
    }

    public function isTypeProduct(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_PRODUCT);
    }

    public function isTypeProductGift(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_PRODUCT_GIFT);
    }

    public function isTypePayment(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_PAYMENT);
    }

    public function isTypeTransport(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_TRANSPORT);
    }

    public function isTypeDiscount(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_DISCOUNT);
    }

    public function isTypeRounding(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_ROUNDING);
    }

    public function isTypePromotion(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_PROMOTION);
    }

    public function isTypeAdditionalService(): bool
    {
        return $this->isType(OrderItemTypeEnum::TYPE_ADDITIONAL_SERVICE);
    }

    protected function checkTypeOf(string $type): void
    {
        if ($this->type !== $type) {
            throw new WrongItemTypeException($type, $this->type);
        }
    }

    protected function checkTypeTransport(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_TRANSPORT);
    }

    protected function checkTypePayment(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_PAYMENT);
    }

    protected function checkTypeProduct(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_PRODUCT);
    }

    protected function checkTypeProductGift(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_PRODUCT_GIFT);
    }

    protected function checkTypeAdditionalService(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_ADDITIONAL_SERVICE);
    }

    protected function checkTypeProductOrProductGift(): void
    {
        if (!$this->isTypeProduct() && !$this->isTypeProductGift()) {
            throw new WrongItemTypeException(OrderItemTypeEnum::TYPE_PRODUCT, $this->type);
        }
    }

    protected function checkTypeDiscount(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_DISCOUNT);
    }

    protected function checkTypeRounding(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_ROUNDING);
    }

    protected function checkTypePromotion(): void
    {
        $this->checkTypeOf(OrderItemTypeEnum::TYPE_PROMOTION);
    }

    /**
     * @return string
     */
    public function getType()
    {
        return $this->type;
    }

    public function addRelatedItem(self $relatedItem): void
    {
        $this->relatedItems->add($relatedItem);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Order\Item\OrderItem[]
     */
    public function getRelatedItems()
    {
        return $this->relatedItems->getValues();
    }
}

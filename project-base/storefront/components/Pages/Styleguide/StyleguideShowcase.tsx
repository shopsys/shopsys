import { Alert } from 'components/Basic/Alert/Alert';
import { Flag } from 'components/Basic/Flag/Flag';
import { CheckmarkRoundIcon } from 'components/Basic/Icon/CheckmarkRoundIcon';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { Button } from 'components/Forms/Button/Button';
import { Spinbox } from 'components/Forms/Spinbox/Spinbox';
import { TextInput } from 'components/Forms/TextInput/TextInput';
import { TypeListedProductPriceFragment } from 'graphql/requests/products/fragments/ListedProductPriceFragment.generated';
import { TypeAvailability, TypeAvailabilityStatusEnum } from 'graphql/types';
import { ChangeEvent, useState } from 'react';

const SHOWCASE_PRICE: TypeListedProductPriceFragment = {
    __typename: 'ProductPrice',
    priceWithVat: '2490',
    priceWithoutVat: '2058',
    vatAmount: '432',
    isPriceFrom: false,
    percentageDiscount: 22,
    basicPrice: { __typename: 'Price', priceWithVat: '3190' },
};

const SHOWCASE_AVAILABILITY: TypeAvailability = {
    name: 'In stock',
    status: TypeAvailabilityStatusEnum.InStock,
};

/**
 * The opening of the styleguide: real components working together on a brand surface, so the current theme
 * shows at a glance before the reader goes through the sections one by one.
 */
export const StyleguideShowcase: FC = () => {
    const [email, setEmail] = useState('jana.novakova@example.com');

    const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);

    return (
        <figure className="flex flex-col gap-3">
            <div className="grid vl:grid-cols-[1.1fr_1fr] items-start gap-6 rounded-surface bg-background-brand p-5 vl:p-10 sm:p-8">
                <div className="flex flex-col gap-5 rounded-card bg-background-default p-5">
                    <div className="flex gap-4">
                        <div aria-hidden className="size-24 shrink-0 rounded-control bg-background-more sm:size-28" />

                        <div className="flex min-w-0 flex-col items-start gap-2">
                            <Flag type="highlight">Bestseller</Flag>
                            <p className="font-product-name text-md">Wireless headphones with noise cancelling</p>
                            <ProductAvailability
                                availability={SHOWCASE_AVAILABILITY}
                                availableStoresCount={null}
                                isInquiryType={false}
                            />
                            <ProductPrice productPrice={SHOWCASE_PRICE} />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Spinbox
                            className="w-auto"
                            defaultValue={1}
                            id="styleguide-showcase-quantity"
                            min={1}
                            step={1}
                        />
                        <Button className="flex-1 whitespace-nowrap" size="large">
                            Add to cart
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    <TextInput
                        id="styleguide-showcase-email"
                        label="E-mail"
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                    />

                    <div className="flex flex-wrap gap-3">
                        <Button size="large" variant="secondary">
                            Compare
                        </Button>
                        <Button size="large" variant="outline">
                            Add to wishlist
                        </Button>
                    </div>

                    <Alert icon={CheckmarkRoundIcon} title="Added to cart" variant="success">
                        Wireless headphones with noise cancelling, 1 piece.
                    </Alert>
                </div>
            </div>

            <figcaption className="text-sm text-text-less">
                A product tile, a field, buttons and an alert: live components in the current theme.
            </figcaption>
        </figure>
    );
};

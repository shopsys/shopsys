import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { DeliveryAddressIcon } from 'components/Basic/Icon/DeliveryAddressIcon';
import { ReceiptIcon } from 'components/Basic/Icon/ReceiptIcon';
import { StarIcon } from 'components/Basic/Icon/StarIcon';
import { Button } from 'components/Forms/Button/Button';
import { StyleguideCode, StyleguidePreview, StyleguideRules, StyleguideSpecimen } from './StyleguideElements';

export const StyleguideEmptyStates: FC = () => (
    <>
        <StyleguidePreview className="flex max-w-2xl flex-col gap-5">
            <StyleguideSpecimen
                className="rounded-card bg-background-default w-full"
                hint="a whole page, such as the cart, the wishlist, the search or an error page"
                label='size="page"'
            >
                <EmptyState
                    description="Products you add will appear here."
                    icon={CartIcon}
                    size="page"
                    title="Your cart is empty"
                >
                    <Button>Start shopping</Button>
                </EmptyState>
            </StyleguideSpecimen>

            <StyleguideSpecimen
                className="rounded-card bg-background-default w-full"
                hint="an area of a page that is its main content, such as the orders"
                label='size="default"'
            >
                <EmptyState
                    description="Your order history will appear here after your first purchase."
                    icon={ReceiptIcon}
                    title="You have no orders"
                >
                    <Button>Start shopping</Button>
                </EmptyState>
            </StyleguideSpecimen>

            <StyleguideSpecimen
                className="rounded-card bg-background-default w-full"
                hint="the page has its primary action elsewhere, such as the reviews next to Add to cart"
                label='size="default", outline action'
            >
                <EmptyState
                    description="Share your experience and help other customers decide."
                    icon={StarIcon}
                    title="No reviews yet"
                >
                    <Button variant="outline">Write a review</Button>
                </EmptyState>
            </StyleguideSpecimen>

            <StyleguideSpecimen
                className="rounded-card bg-background-default w-full"
                hint="a section whose heading holds the action, such as the delivery addresses in the profile"
                label='size="compact"'
            >
                <EmptyState
                    description="Save an address to choose it quickly when you order."
                    icon={DeliveryAddressIcon}
                    size="compact"
                    title="You have no saved delivery addresses"
                />
            </StyleguideSpecimen>
        </StyleguidePreview>

        <StyleguideRules
            rules={[
                'An empty state says that a page, a list or an area has nothing to show yet, and its description says what fills it or what to do next.',
                <>
                    The page size is a whole page with nothing to show: its title is the h1 and its next step is a
                    button or the search field, with a line of help under it when the customer may get stuck (
                    <StyleguideCode>EmptyStateHelpNote</StyleguideCode>). The default size is an area of a page, the
                    compact size sits in a section of a page, a form or a popup.
                </>,
                'The page and default sizes sit on the page without a card, only the compact row is grey. The icon shows the missing content in a grey circle.',
                'The button is primary when the empty state is the main content of the page, and outline when the page has its primary action elsewhere. On a phone it spans the width.',
                'Keep the action where it is when the list has records: when the heading of the section holds it, the empty state has none, so it does not move when the first record appears.',
            ]}
        />
    </>
);

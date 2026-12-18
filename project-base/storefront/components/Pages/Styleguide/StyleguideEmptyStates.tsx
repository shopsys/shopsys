import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { DeliveryAddressIcon } from 'components/Basic/Icon/DeliveryAddressIcon';
import { OrderIcon } from 'components/Basic/Icon/OrderIcon';
import { StarIcon } from 'components/Basic/Icon/StarIcon';
import { Button } from 'components/Forms/Button/Button';
import { SearchNoResults } from 'components/Pages/Search/SearchNoResults';
import { StyleguideCode, StyleguidePreview, StyleguideRules, StyleguideSpecimen } from './StyleguideElements';

export const StyleguideEmptyStates: FC = () => (
    <>
        <StyleguidePreview className="flex max-w-2xl flex-col gap-5">
            <StyleguideSpecimen className="w-full" hint="an area of a page, such as the orders" label='size="default"'>
                <EmptyState
                    description="Your order history will appear here after your first purchase."
                    icon={OrderIcon}
                    title="You have no orders"
                />
            </StyleguideSpecimen>

            <StyleguideSpecimen className="w-full" hint="with an action that has no other place" label="children">
                <EmptyState
                    description="Share your experience and help other customers decide."
                    icon={StarIcon}
                    title="No reviews yet"
                >
                    <Button size="small" variant="outline">
                        Write a review
                    </Button>
                </EmptyState>
            </StyleguideSpecimen>

            <StyleguideSpecimen
                className="w-full"
                hint="a search that found nothing offers the next step"
                label="SearchNoResults"
            >
                <SearchNoResults searchString="xyzqwe" />
            </StyleguideSpecimen>

            <StyleguideSpecimen
                className="w-full"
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
                'An empty state says that a list or an area has nothing to show yet, and its description says what fills it or what to do next.',
                <>
                    The default size fills an area of a page, the compact size sits in a section of a page, a form or a
                    popup. A whole page with nothing to show, such as the empty cart, is a{' '}
                    <StyleguideCode>PageHero</StyleguideCode>.
                </>,
                'Keep the action where it is when the list has records: when the heading of the section holds it, the empty state has none, so it does not move when the first record appears.',
                'A dead end offers a way on: a search that found nothing gives tips for another search, the categories of the main menu and the contact.',
                'The icon shows the missing content. The title is text, not a heading, because it belongs to the section it sits in.',
            ]}
        />
    </>
);

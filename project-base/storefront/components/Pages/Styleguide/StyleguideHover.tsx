import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Link } from 'components/Basic/Link/Link';
import { ProductCompareButton } from 'components/Blocks/Product/ButtonsAction/ProductCompareButton';
import { Button } from 'components/Forms/Button/Button';
import { Checkbox } from 'components/Forms/Checkbox/Checkbox';
import { useState } from 'react';
import {
    StyleguideCode,
    StyleguideMatrix,
    StyleguideMatrixLabel,
    StyleguidePreview,
    StyleguideRules,
    StyleguideSpecimen,
    StyleguideSubSection,
} from './StyleguideElements';

const HOVER_ROLE_COLUMNS = ['Role', 'On hover', 'Where'];

const hoverRoleRows = [
    {
        label: <StyleguideMatrixLabel hint="Link, TextButton, ShowMoreButton" name="Text link" />,
        cells: [
            'Underlined and darkens. A navigation link (menu, footer column, breadcrumbs) gets the underline only on hover.',
            'links in text, text actions, menus',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="Button, LinkButton, IconButton, Tag" name="Button" />,
        cells: [
            'Its surface changes by the tokens of its variant. A ghost icon button gets a surface only on hover.',
            'buttons, tags, pagination, the cart in the header',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="an icon with a label, no surface" name="Action without a surface" />,
        cells: [
            'Only the color: a muted icon and label turn to the accent. Navigation among equal items (tabs, the footer menu) darkens, a tab also shows a grey line where the current line would move. The header and the footer use the colors of their theme.',
            'compare, wishlist, ask a question, icons in the header, social links',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="a grey tile that is one link or one choice" name="Card" />,
        cells: [
            <span key="hover">
                The tile turns white with a grey border. A card in a listing that leads to another page also rises by{' '}
                <StyleguideCode>shadow-card-hovered</StyleguideCode>, a card for a choice and an item in a menu do not.
                A highlighted product card gets the brand border instead of the grey one, so it stays marked.
            </span>,
            'products, categories, subcategories, blog articles, transport and payment, stores',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="an item of a list or a menu" name="Row" />,
        cells: [
            'The background contrasts with the surface it sits on: on white it turns grey, on grey it turns white. A grey tile of a menu darkens one step, like a tag.',
            'select options, sorting, menus, table rows, filter values',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="an area with several links" name="Link group" />,
        cells: [
            'The area gets a light background, so the customer sees which group the pointer is in. The links inside answer as text links.',
            'the category columns of the main menu',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="Checkbox, Radiobutton, ToggleSwitch" name="Choice" />,
        cells: [
            'A ring around the indicator, over all labels of the choice. The label keeps its color, a checked choice has the accent label. A thumbnail of a gallery is its own indicator: it gets a dark border, the selected one keeps the brand border.',
            'checkboxes, radio buttons, switches, color swatches, the range slider, thumbnails of a gallery',
        ],
    },
    {
        label: <StyleguideMatrixLabel hint="TextInput, Select, Textarea, Dropzone" name="Field" />,
        cells: ['The border and the floating label darken.', 'form fields'],
    },
];

export const StyleguideHover: FC = () => {
    const [isProductInComparison, setIsProductInComparison] = useState(false);
    const [isChecked, setIsChecked] = useState(false);

    return (
        <>
            <StyleguideSubSection
                description="Pick the role by what the element is. Each role answers in one way, so the same kind of element reacts the same everywhere."
                title="Roles"
            >
                <StyleguideMatrix columns={HOVER_ROLE_COLUMNS} rows={hoverRoleRows} />
            </StyleguideSubSection>

            <StyleguideRules
                rules={[
                    'An underline means a text link. A button, an action without a surface, a card or a row never gets one on hover.',
                    'A surface means a button, a card, a row or the area of a link group. A text link never gets one.',
                    'Accent for an action, a darker color for navigation among equal items.',
                    <>
                        The current item of a navigation (<StyleguideCode>aria-current</StyleguideCode>) does not react
                        to hover, because it leads where the customer already is: the current tab, the current section
                        of an article, the current blog category (
                        <StyleguideCode>CURRENT_NAVIGATION_LINK_CLASS_NAME</StyleguideCode>). The current page in the
                        breadcrumbs is not a link at all.
                    </>,
                    <>
                        One shadow for the cards that rise (<StyleguideCode>shadow-card-hovered</StyleguideCode>) and no
                        movement of the card itself.
                    </>,
                    'A photo zooms slightly inside its frame: blog articles, photos of a store, adverts. A product or a category image does not zoom, it shows the goods as they are.',
                    'An arrow that leads further (more articles, a sub-panel, back) moves a little in its direction. An arrow inside a button stays, the surface answers.',
                    'Secondary controls of a card, such as the arrows of the product gallery or the handle that reorders compared products, appear on hover and on keyboard focus, so a listing stays calm. Where nothing hovers, they stay visible or a gesture replaces them.',
                    'A panel of the header opened by hover, the navigation menu or the cart, opens after the pointer rests on its trigger for 400 ms, closes as soon as the pointer leaves it and dims the page behind it. Its trigger keeps the hover look while the panel is open. A panel attached to an icon, the cart or the account menu, has a border and a shadow, the panel attached to the navigation has a shadow.',
                ]}
            />

            <StyleguideSubSection description="Hover each specimen to compare the answers." title="Try it">
                <StyleguidePreview className="flex flex-wrap items-start gap-x-12 gap-y-8">
                    <StyleguideSpecimen hint="text link" label="<Link>">
                        <p className="text-sm">
                            Read the <Link href="/styleguide">terms and conditions</Link>.
                        </p>
                    </StyleguideSpecimen>

                    <StyleguideSpecimen hint="button" label="<Button>">
                        <Button size="small" variant="secondary">
                            Add to list
                        </Button>
                    </StyleguideSpecimen>

                    <StyleguideSpecimen hint="action without a surface" label="<ProductCompareButton>">
                        <ProductCompareButton
                            isProductInComparison={isProductInComparison}
                            productName="Styleguide product"
                            toggleProductInComparison={() => setIsProductInComparison(!isProductInComparison)}
                            isWithText
                        />
                    </StyleguideSpecimen>

                    <StyleguideSpecimen hint="card that leads to another page" label="<ExtendedNextLink>">
                        <ExtendedNextLink
                            className="block w-56 rounded-card border border-background-more bg-background-more p-4 text-sm text-text-default no-underline transition-[box-shadow,border-color,background-color,color] duration-200 ease-out hover:border-border-less hover:bg-background-default hover:text-text-default hover:no-underline pointer-fine:hover:shadow-card-hovered motion-reduce:duration-0"
                            href="/styleguide"
                        >
                            <span className="block font-semibold">Category</span>
                            <span className="block">The whole tile is one link.</span>
                        </ExtendedNextLink>
                    </StyleguideSpecimen>

                    <StyleguideSpecimen hint="rows on a white surface" label="<ul>">
                        <ul className="w-56 overflow-hidden rounded-input border border-border-less bg-background-default text-sm">
                            {['Price ascending', 'Price descending', 'Name'].map((option) => (
                                <li key={option}>
                                    <button
                                        className="w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-background-more"
                                        type="button"
                                    >
                                        {option}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </StyleguideSpecimen>

                    <StyleguideSpecimen hint="choice" label="<Checkbox>">
                        <Checkbox
                            id="styleguide-hover-checkbox"
                            label="Only goods in stock"
                            name="styleguide-hover-checkbox"
                            value={isChecked}
                            onChange={() => setIsChecked(!isChecked)}
                        />
                    </StyleguideSpecimen>
                </StyleguidePreview>
            </StyleguideSubSection>
        </>
    );
};

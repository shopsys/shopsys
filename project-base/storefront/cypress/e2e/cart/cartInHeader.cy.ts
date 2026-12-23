import { openHeaderCartByMouseover, removeProductFromHeaderCartWithSpinbox } from './cartSupport';
import { changeBlogArticleDynamicPartsToStaticDemodata } from 'e2e/visits/visitsSupport';
import { staticData } from 'fixtures/demodata';
import {
    checkNumberOfApiRequestsTriggeredByActions,
    getHeaderElementByTID,
    getSnapshotIndexingFunction,
    initializePersistStoreInLocalStorageToDefaultValues,
    SNAPSHOT_GROUP,
    takeSnapshotAndCompare,
} from 'support';
import { TIDs } from 'tids';

const SUBGROUP_INDEX = 0;
const getSnapshotFullIndexAsString = getSnapshotIndexingFunction(SNAPSHOT_GROUP.CART, SUBGROUP_INDEX);

describe('Cart In Header Tests', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
        cy.addProductToCartForTest(staticData.products.helloKitty.uuid, 2).then((cart) =>
            cy.storeCartUuidInLocalStorage(cart.uuid),
        );
        cy.addProductToCartForTest(staticData.products.philips32PFL4308.uuid);
        cy.visitAndWaitForStableAndInteractiveDOM('/');
    });

    it('[Cart Header Remove] should remove products from cart using cart in header and then close the empty cart', () => {
        changeBlogArticleDynamicPartsToStaticDemodata();
        openHeaderCartByMouseover();
        removeProductFromHeaderCartWithSpinbox(staticData.products.helloKitty.catnum, 2);
        takeSnapshotAndCompare(getSnapshotFullIndexAsString(), 'after first remove', {
            blackout: [
                { tid: TIDs.banners_slider, zIndex: 5999 },
                { tid: TIDs.simple_navigation_image },
                { tid: TIDs.header_cart_list_item_image, zIndex: 10001 },
                { tid: TIDs.blog_preview_image },
                { tid: TIDs.product_list_item_image },
                { tid: TIDs.footer_social_links },
                { tid: TIDs.footer_payment_images },
                { tid: TIDs.footer_copyright },
            ],
            preserveFixed: [TIDs.header_cart],
        });
        removeProductFromHeaderCartWithSpinbox(staticData.products.philips32PFL4308.catnum, 1);
        // an empty cart has nothing to preview, so the popover closes and the cart is only a link to the cart page
        cy.getByTID([TIDs.header_cart_popover]).should('not.exist');
        getHeaderElementByTID(TIDs.header_cart_button).should('not.exist');
        // the removed control took the focus with it, so the focus stays in the cart on its link
        getHeaderElementByTID(TIDs.header_cart_link).should('have.focus');
        takeSnapshotAndCompare(getSnapshotFullIndexAsString(), 'after second remove', {
            wait: 2000,
            blackout: [
                { tid: TIDs.banners_slider, zIndex: 5999 },
                { tid: TIDs.simple_navigation_image },
                { tid: TIDs.blog_preview_image },
                { tid: TIDs.product_list_item_image },
                { tid: TIDs.footer_social_links },
                { tid: TIDs.footer_payment_images },
                { tid: TIDs.footer_copyright },
            ],
            preserveFixed: [TIDs.header_cart],
        });
    });

    it('[Cart Header Remove - Rapid Click] should send only one RemoveFromCart request when clicking rapidly', () => {
        openHeaderCartByMouseover();

        checkNumberOfApiRequestsTriggeredByActions(
            () => {
                cy.getByTID([
                    [TIDs.header_cart_list_item_, staticData.products.philips32PFL4308.catnum],
                    TIDs.forms_spinbox_decrease,
                ])
                    .should('be.visible')
                    .focus();
                cy.realPress('{enter}');
                cy.realPress('{enter}');
                cy.realPress('{enter}');
                cy.realPress('{enter}');
            },
            1,
            'RemoveFromCartMutation',
        );
    });

    it('[Cart Header Gift] should display gift item without remove controls', () => {
        cy.addProductToCartForTest(staticData.products.delonghi.uuid);
        cy.reloadAndWaitForStableAndInteractiveDOM();

        openHeaderCartByMouseover();

        cy.getByTID([[TIDs.header_cart_list_item_, staticData.products.giftTicket100czk.catnum]])
            .scrollIntoView()
            .should('be.visible')
            .and('contain.text', staticData.products.giftTicket100czk.name);
        cy.getByTID([
            [TIDs.header_cart_list_item_, staticData.products.giftTicket100czk.catnum],
            TIDs.pages_cart_removecartitembutton,
        ]).should('not.exist');
        cy.getByTID([
            [TIDs.header_cart_list_item_, staticData.products.giftTicket100czk.catnum],
            TIDs.forms_spinbox_decrease,
        ]).should('not.exist');
    });

    it('[Cart Header Keyboard] should open the cart by Enter and close it by Escape', () => {
        getHeaderElementByTID(TIDs.header_cart_button).focus();
        cy.realPress('{enter}');
        getHeaderElementByTID(TIDs.header_cart_button).should('have.attr', 'aria-expanded', 'true');
        cy.getByTID([TIDs.header_cart_popover]).should('be.visible');

        cy.realPress('Tab');
        cy.getByTID([TIDs.header_cart_popover]).find(':focus').should('exist');

        cy.realPress('{esc}');
        getHeaderElementByTID(TIDs.header_cart_button).should('have.attr', 'aria-expanded', 'false');
        getHeaderElementByTID(TIDs.header_cart_button).should('have.focus');
        cy.getByTID([TIDs.header_cart_popover]).should('not.exist');
    });

    it('[Cart Header Hover] should close the cart before opening the account dialog on click', () => {
        getHeaderElementByTID(TIDs.header_homepage_link).realHover({ scrollBehavior: false });
        getHeaderElementByTID(TIDs.header_cart_link).should('be.visible').realHover({ scrollBehavior: false });
        getHeaderElementByTID(TIDs.header_cart_button).should('have.attr', 'aria-expanded', 'true');
        cy.getByTID([TIDs.overlay]).should('be.visible');

        getHeaderElementByTID(TIDs.my_account_link)
            .should('be.visible')
            .realHover({ scrollBehavior: false })
            .should('have.attr', 'aria-expanded', 'false');
        getHeaderElementByTID(TIDs.header_cart_button).should('have.attr', 'aria-expanded', 'false');
        cy.getByTID([TIDs.layout_popup]).should('not.exist');
        getHeaderElementByTID(TIDs.my_account_link).click({ scrollBehavior: false });
        cy.getByTID([TIDs.layout_popup, TIDs.login_form]).should('be.visible');
        cy.realPress('{esc}');
        cy.getByTID([TIDs.layout_popup]).should('not.exist');
        cy.getByTID([TIDs.overlay]).should('not.exist');

        getHeaderElementByTID(TIDs.header_cart_link).should('be.visible').realHover({ scrollBehavior: false });
        getHeaderElementByTID(TIDs.header_cart_button).should('have.attr', 'aria-expanded', 'true');
        getHeaderElementByTID(TIDs.my_account_link).should('have.attr', 'aria-expanded', 'false');
        cy.getByTID([
            TIDs.header,
            TIDs.header_cart,
            [TIDs.header_cart_list_item_, staticData.products.helloKitty.catnum],
        ])
            .filter(':visible')
            .should('exist');
    });
});

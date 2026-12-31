import { fillInEmailAndPasswordInLoginPopup, submitLoginPopupForm } from 'e2e/authentication/authenticationSupport';
import { url } from 'fixtures/demodata';
import { checkUrl, getHeaderElementByTID } from 'support';
import { TIDs } from 'tids';

export const checkCartContents = (
    expectedItems: { product: { catnum: string; name: string; fullName?: string }; quantity: number }[],
) => {
    cy.getByTID([TIDs.pages_cart_list_item_name]).should('have.length', expectedItems.length);

    expectedItems.forEach(({ product, quantity }) => {
        cy.getByTID([[TIDs.pages_cart_list_item_, product.catnum]])
            .should('be.visible')
            .and('contain.text', product.catnum);
        cy.getByTID([[TIDs.pages_cart_list_item_, product.catnum], TIDs.pages_cart_list_item_name])
            .should('be.visible')
            .and('have.text', product.fullName ?? product.name);
        cy.getByTID([[TIDs.pages_cart_list_item_, product.catnum], TIDs.spinbox_input])
            .should('be.visible')
            .and('have.value', String(quantity));
    });
};

export const increaseCartItemQuantityWithSpinbox = (catnum: string) => {
    cy.getByTID([[TIDs.pages_cart_list_item_, catnum], TIDs.forms_spinbox_increase]).click();
};

export const decreaseCartItemQuantityWithSpinbox = (catnum: string) => {
    cy.getByTID([[TIDs.pages_cart_list_item_, catnum], TIDs.forms_spinbox_decrease]).click();
};

export const goToNextOrderStep = () => {
    cy.getByTID([TIDs.blocks_orderaction_next]).click();
    cy.waitForStableAndInteractiveDOM();
};

export const goToPreviousOrderStep = () => {
    cy.getByTID([TIDs.blocks_orderaction_back]).click();
    cy.waitForStableAndInteractiveDOM();
};

export const addProductToCartFromProductList = (productCatnum: string) => {
    cy.getByTID([[TIDs.blocks_product_list_listeditem_, productCatnum], TIDs.blocks_product_addtocart])
        .should('be.visible')
        .click();
};

export const addProductToCartFromPromotedProductsOnHomepage = (productCatnum: number | string) => {
    cy.getByTID([
        TIDs.blocks_product_slider_promoted_products,
        [TIDs.blocks_product_list_listeditem_, productCatnum],
        TIDs.blocks_product_addtocart,
    ]).click();
};

export const searchProductByNameWithAutocomplete = (productName: string) => {
    getHeaderElementByTID(TIDs.layout_header_search_autocomplete_input).type(productName);
    cy.getByTID([TIDs.layout_header_search_autocomplete_popup_products]).contains(productName);
    getHeaderElementByTID(TIDs.layout_header_search_autocomplete_input).type('{enter}');
};

export const goToCartPageFromHeader = () => {
    getHeaderElementByTID(TIDs.header_cart_link).click();
    checkUrl(url.cart);
    cy.waitForStableAndInteractiveDOM();
};

export const goToHomepageFromHeader = () => {
    getHeaderElementByTID(TIDs.header_homepage_link).click();
    checkUrl('/');
    cy.waitForStableAndInteractiveDOM();
};

export const loginInThirdOrderStep = (password: string) => {
    cy.getByTID([TIDs.login_in_order_button]).click();
    fillInEmailAndPasswordInLoginPopup(undefined, password);
    submitLoginPopupForm();
};

export const openHeaderCartByMouseover = () => {
    getHeaderElementByTID(TIDs.header_cart_link).trigger('mouseover');
    cy.getByTID([TIDs.header_cart_popover])
        .should('be.visible')
        .and('have.css', 'opacity', '1')
        .and('have.css', 'transform', 'none');
    cy.scrollTo('topLeft');
};

export const removeProductFromHeaderCartWithSpinbox = (catnum: string, quantity: number) => {
    for (let i = 0; i < quantity; i++) {
        // scrolling to the control would swap the header for the fixed one and make this cart inert
        cy.getByTID([[TIDs.header_cart_list_item_, catnum], TIDs.forms_spinbox_decrease])
            .should('be.visible')
            .click({ scrollBehavior: false });
        cy.waitForStableAndInteractiveDOM();
    }
};

export const removeProductFromCartPage = (catnum: string) => {
    cy.getByTID([[TIDs.pages_cart_list_item_, catnum], TIDs.pages_cart_removecartitembutton]).click();
};

export const checkCartItemSpinboxDecreaseButtonIsEnabled = (catnum: string) => {
    cy.getByTID([[TIDs.pages_cart_list_item_, catnum], TIDs.forms_spinbox_decrease]).should(
        'not.have.css',
        'pointer-events',
        'none',
    );
};

export const checkCartItemSpinboxIncreaseButtonIsEnabled = (catnum: string) => {
    cy.getByTID([[TIDs.pages_cart_list_item_, catnum], TIDs.forms_spinbox_increase]).should(
        'not.have.css',
        'pointer-events',
        'none',
    );
};

export const clickOnPromoCodeButton = () => {
    cy.getByTID([TIDs.blocks_promocode_add_button]).click();
};

export const applyCodeOnCartPage = (code: string) => {
    cy.get('#apply-code-form-code').should('be.visible').clear({ force: true }).type(code, { force: true });
    cy.getByTID([TIDs.blocks_promocode_apply_button]).click();
};

export const checkAndDismissCartModifications = (text: string) => {
    cy.getByTID([TIDs.cart_modifications_box]).should('contain.text', text);
    cy.getByTID([TIDs.cart_modifications_box_close_button]).click();
    cy.getByTID([TIDs.cart_modifications_box]).should('not.exist');
};

export const removePromoCodeOnCartPage = () => {
    cy.getByTID([TIDs.blocks_promocode_remove_button]).click();
};

export const addToCartOnProductDetailPage = () => {
    cy.getByTID([TIDs.pages_productdetail_addtocart_button]).click();
};

export const addVariantToCartFromMainVariantDetail = (catnum: string) => {
    cy.getByTID([[TIDs.pages_productdetail_variant_, catnum], TIDs.blocks_product_addtocart]).click();
};

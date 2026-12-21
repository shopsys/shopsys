import { staticData, url } from 'fixtures/demodata';
import { initializePersistStoreInLocalStorageToDefaultValues } from 'support';
import { TIDs } from 'tids';

const SEARCH_STRING_WITHOUT_RESULTS = 'xyzqwe';

describe('Search Without Results Tests', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
    });

    it('[Search Page No Results] should offer another search instead of the product list', () => {
        cy.visitAndWaitForStableAndInteractiveDOM(`${url.search}${SEARCH_STRING_WITHOUT_RESULTS}`);

        cy.getByTID([TIDs.search_no_results]).should('be.visible').and('contain.text', SEARCH_STRING_WITHOUT_RESULTS);
        cy.getByTID([TIDs.search_no_results]).find('input[type="search"]').should('be.visible');
        cy.getByTID([TIDs.product_list]).should('not.exist');
        cy.getByTID([TIDs.search_results_heading]).should('not.exist');
    });

    it('[Search Page Filter No Results] should clear the filter that hid all products', () => {
        const productName = staticData.products.helloKitty.name;
        const filterAboveAllPrices = encodeURIComponent(JSON.stringify({ minimalPrice: 999999 }));
        cy.visitAndWaitForStableAndInteractiveDOM(
            `${url.search}${encodeURIComponent(productName)}&filter=${filterAboveAllPrices}`,
        );

        cy.getByTID([TIDs.search_no_results]).should('not.exist');
        cy.getByTID([TIDs.filtered_products_clear_filters_button]).should('be.visible').click();
        cy.waitForStableAndInteractiveDOM();

        cy.url().should('not.contain', 'filter=');
        cy.getByTID([[TIDs.blocks_product_list_listeditem_, staticData.products.helloKitty.catnum]]).should(
            'be.visible',
        );
    });
});

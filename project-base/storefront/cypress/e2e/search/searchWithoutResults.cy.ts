import { staticData, url } from 'fixtures/demodata';
import { initializePersistStoreInLocalStorageToDefaultValues } from 'support';
import { TIDs } from 'tids';

describe('Search Without Results Tests (SSP-4759)', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
    });

    it('[Search Page Filter No Results] should clear the filter that hid all products', () => {
        const productName = staticData.products.helloKitty.name;
        const filterAboveAllPrices = encodeURIComponent(JSON.stringify({ minimalPrice: 999999 }));
        cy.visitAndWaitForStableAndInteractiveDOM(
            `${url.search}${encodeURIComponent(productName)}&filter=${filterAboveAllPrices}`,
        );

        cy.getByTID([TIDs.filtered_products_clear_filters_button]).should('be.visible').click();
        cy.waitForStableAndInteractiveDOM();

        cy.url().should('not.contain', 'filter=');
        cy.getByTID([[TIDs.blocks_product_list_listeditem_, staticData.products.helloKitty.catnum]]).should(
            'be.visible',
        );
    });
});

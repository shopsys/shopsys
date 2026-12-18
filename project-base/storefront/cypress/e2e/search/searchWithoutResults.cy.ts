import { staticData, url } from 'fixtures/demodata';
import { checkUrl, getHeaderElementByTID, initializePersistStoreInLocalStorageToDefaultValues } from 'support';
import { TIDs } from 'tids';

const SEARCH_STRING_WITHOUT_RESULTS = 'xyzqwe';

describe('Search Without Results Tests (SSP-4759)', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
    });

    it('[Search Page No Results] should offer the main categories instead of the product list', () => {
        cy.visitAndWaitForStableAndInteractiveDOM(`${url.search}${SEARCH_STRING_WITHOUT_RESULTS}`);

        cy.getByTID([TIDs.search_no_results]).should('be.visible').and('contain.text', SEARCH_STRING_WITHOUT_RESULTS);
        cy.getByTID([TIDs.product_list]).should('not.exist');

        cy.getByTID([TIDs.search_no_results_categories])
            .find('a')
            .should('have.length.greaterThan', 0)
            .first()
            .then(($categoryLink) => {
                const categoryUrl = $categoryLink.attr('href');
                expect(categoryUrl).to.be.a('string').and.not.be.empty;

                cy.wrap($categoryLink).click();
                cy.waitForStableAndInteractiveDOM();
                checkUrl(categoryUrl!);
            });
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

    it('[Autocomplete No Results] should offer the favorites under the message', () => {
        cy.visitAndWaitForStableAndInteractiveDOM('/');

        getHeaderElementByTID(TIDs.layout_header_search_autocomplete_input).type(SEARCH_STRING_WITHOUT_RESULTS);

        cy.getByTID([
            TIDs.layout_header_search_autocomplete_popup_no_results,
            TIDs.layout_header_search_autocomplete_popup_favorites,
        ]).should('be.visible');
    });
});

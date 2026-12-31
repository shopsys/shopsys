import { url } from 'fixtures/demodata';
import { checkUrl, getHeaderElementByTID, initializePersistStoreInLocalStorageToDefaultValues } from 'support';
import { TIDs } from 'tids';

const openEmptyHeaderSearch = () => {
    getHeaderElementByTID(TIDs.layout_header_search_autocomplete_input).should('have.value', '').click();
};

const getRecentSearches = () => cy.getByTID([TIDs.header, TIDs.layout_header_search_autocomplete_popup_recent_searches]);

describe('Recent Searches Tests (SSP-4756)', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
    });

    it('[Recent Searches] should remember submitted queries, search them again and remove them', () => {
        cy.visitAndWaitForStableAndInteractiveDOM('/');
        getHeaderElementByTID(TIDs.layout_header_search_autocomplete_input).type('kitty{enter}');
        checkUrl(`${url.search}kitty`);

        cy.visitAndWaitForStableAndInteractiveDOM('/');
        openEmptyHeaderSearch();
        getRecentSearches().contains('button', 'kitty').click();
        checkUrl(`${url.search}kitty`);

        cy.reload();
        cy.waitForStableAndInteractiveDOM();
        openEmptyHeaderSearch();
        getRecentSearches().contains('li', 'kitty').find('button').last().click();
        getRecentSearches().should('not.exist');
    });
});

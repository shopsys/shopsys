import { getHeaderElementByTID, initializePersistStoreInLocalStorageToDefaultValues } from 'support';
import { TIDs } from 'tids';

const SEARCH_STRING_WITHOUT_RESULTS = 'xyzqwe';

describe('Autocomplete Without Results Tests', () => {
    beforeEach(() => {
        initializePersistStoreInLocalStorageToDefaultValues();
    });

    it('[Autocomplete No Results] should offer the favorites under the message', () => {
        cy.visitAndWaitForStableAndInteractiveDOM('/');

        getHeaderElementByTID(TIDs.layout_header_search_autocomplete_input).type(SEARCH_STRING_WITHOUT_RESULTS);

        cy.getByTID([TIDs.layout_header_search_autocomplete_popup_no_results]).should('be.visible');
        cy.getByTID([TIDs.layout_header_search_autocomplete_popup_favorites]).should('be.visible');
    });
});

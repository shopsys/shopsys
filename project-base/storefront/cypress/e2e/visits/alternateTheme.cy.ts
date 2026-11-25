import {
    getSnapshotIndexingFunction,
    initializePersistStoreInLocalStorageToDefaultValues,
    SNAPSHOT_GROUP,
    takeSnapshotAndCompare,
} from 'support';
import { TIDs } from 'tids';

const getSnapshotFullIndexAsString = getSnapshotIndexingFunction(SNAPSHOT_GROUP.VISITS, 1);

describe('Alternate storefront colors', () => {
    it('[Homepage] should render the light header and dark footer palettes', () => {
        initializePersistStoreInLocalStorageToDefaultValues();
        cy.visitAndWaitForStableAndInteractiveDOM('/');

        cy.getByTID([TIDs.site_header]).filter('[data-header-theme]').invoke('attr', 'data-header-theme', 'light');
        // The build selects the logos independently of the CSS theme attributes.
        takeSnapshotAndCompare(getSnapshotFullIndexAsString(0), 'light header', {
            capture: TIDs.site_header,
            blackout: [{ tid: TIDs.header_homepage_link }],
        });

        cy.getByTID([TIDs.site_footer]).filter('[data-footer-theme]').invoke('attr', 'data-footer-theme', 'dark');
        cy.getByTID([TIDs.site_footer]).scrollIntoView();
        cy.getByTID([TIDs.footer_logo]).should('be.visible');
        takeSnapshotAndCompare(getSnapshotFullIndexAsString(1), 'dark footer', {
            capture: TIDs.site_footer,
            blackout: [{ tid: TIDs.footer_logo }, { tid: TIDs.footer_payment_images }, { tid: TIDs.footer_copyright }],
        });
    });
});

import { TypeTransportWithAvailablePaymentsAndStoresFragment } from '../../../graphql/requests/transports/fragments/TransportWithAvailablePaymentsAndStoresFragment.generated';
import { TypeOpeningHoursOfDay, TypeStoreOpeningStatusEnum } from '../../../graphql/types';
import { staticData } from 'fixtures/demodata';
import { t, translations } from 'support';
import { TIDs } from 'tids';

const getTransportGroupButtonByName = (transportGroupName: string) =>
    cy.getByTID([TIDs.transport_group_button]).contains(transportGroupName).closest('button');

const checkSelectedOption = (sectionTid: TIDs, expectedUuid: string | null) => {
    const selectedOption = cy.getByTID([sectionTid]).find('input[type="radio"]:checked');

    if (expectedUuid === null) {
        selectedOption.should('not.exist');

        return;
    }

    // The outgoing list stays mounted during its exit animation.
    cy.getByTID([sectionTid]).find('input[type="radio"]').should('have.length', 1);
    selectedOption.should('have.length', 1).and('have.value', expectedUuid);
};

export const checkSelectedTransport = (expectedUuid: string | null) => {
    checkSelectedOption(TIDs.pages_order_transport, expectedUuid);
};

export const checkSelectedPayment = (expectedUuid: string | null) => {
    checkSelectedOption(TIDs.pages_order_payment, expectedUuid);

    if (expectedUuid === null) {
        cy.getByTID([TIDs.pages_order_payment]).should(($section) => {
            const radios = Array.from($section[0].querySelectorAll<HTMLInputElement>('input[type="radio"]'));
            expect(radios.length, 'available payment options').to.be.greaterThan(0);
            expect(new Set(radios.map((radio) => radio.value)).size, 'outgoing payment option removed').to.equal(
                radios.length,
            );

            const sectionRect = $section[0].getBoundingClientRect();
            radios.forEach((radio) => {
                const label = radio.labels?.[0];
                expect(label, `label for payment ${radio.value}`).to.exist;
                expect(Cypress.dom.isVisible(label!), `payment ${radio.value} is visible`).to.equal(true);
                const labelRect = label!.getBoundingClientRect();
                expect(labelRect.top, 'payment starts inside its section').to.be.at.least(sectionRect.top);
                expect(labelRect.bottom, 'payment ends inside its section').to.be.at.most(sectionRect.bottom);
            });
        });
    }
};

export const checkTransportPrice = (transportUuid: string, expected: 'free' | 'paid') => {
    cy.getByTID([TIDs.pages_order_transport])
        .find(`label[for="${transportUuid}"]`)
        // The outgoing transport list remains mounted during the selection animation.
        .should('have.length', 1)
        .and('be.visible')
        .within(() => {
            if (expected === 'free') {
                t('Free').then((free) => {
                    cy.getByTID([TIDs.transport_and_payment_price]).should('have.text', free);
                });
            } else {
                cy.getByTID([TIDs.transport_and_payment_price])
                    .should('be.visible')
                    .invoke('text')
                    .should('match', /[1-9]/);
            }
        });
};

export const openTransportGroupByName = (transportGroupName: string) => {
    getTransportGroupButtonByName(transportGroupName).then(($button) => {
        if ($button.attr('aria-expanded') === 'false') {
            cy.wrap($button).click();
        }
    });

    getTransportGroupButtonByName(transportGroupName)
        .should('have.attr', 'aria-expanded', 'true');

    getTransportGroupButtonByName(transportGroupName)
        .invoke('attr', 'aria-controls')
        .then((transportGroupPanelId) => {
            expect(transportGroupPanelId).to.be.a('string').and.not.be.empty;
            cy.get(`#${transportGroupPanelId}`).should('be.visible');
        });
};

export const chooseTransportPersonalCollectionAndStore = (
    storeUuid: string,
    transportName: string,
    transportGroupName?: string,
) => {
    changeSelectionOfTransportByName(transportName, transportGroupName);
    cy.getByTID([TIDs.layout_popup]).should('be.visible');
    cy.getByTID([[TIDs.store_list_item_, storeUuid]]).then(($storeItem) => {
        if ($storeItem.attr('aria-expanded') === 'false') {
            cy.wrap($storeItem).click();
        }
    });
    cy.getByTID([[TIDs.store_list_item_, storeUuid], TIDs.store_select_button]).click();
    cy.getByTID([TIDs.pages_order_pickupplace_popup_confirm]).should('not.be.disabled').scrollIntoView().click();
};

export const changeSelectionOfTransportByName = (transportName: string, transportGroupName?: string) => {
    cy.get('body').then(($body) => {
        const transportLabelSelector = `[data-tid="${TIDs.pages_order_transport}"] [data-tid="${TIDs.pages_order_selectitem_label_name}"]`;
        const visibleTransportLabel = $body.find(transportLabelSelector).toArray().find(
            (transportLabel) =>
                transportLabel.textContent?.includes(transportName) && Cypress.$(transportLabel).is(':visible'),
        );

        if (visibleTransportLabel) {
            cy.wrap(visibleTransportLabel).click('left');

            return;
        }

        if (transportGroupName === undefined) {
            throw new Error(`Transport "${transportName}" is not visible and no transport group was provided.`);
        }

        openTransportGroupByName(transportGroupName);
        cy.getByTID([TIDs.transport_group_panel, TIDs.pages_order_selectitem_label_name])
            .contains(transportName)
            .click('left');
    });
};

export const changeSelectionOfPaymentByName = (paymentName: string) => {
    cy.getByTID([TIDs.pages_order_payment, TIDs.pages_order_selectitem_label_name]).contains(paymentName).click('left');
};

const checkSectionHasEnabledRadios = (sectionTid: TIDs) => {
    cy.getByTID([sectionTid], { timeout: 10000 }).find('input[type="radio"]').its('length').should('be.gte', 1);
    cy.getByTID([sectionTid], { timeout: 10000 }).find('input[type="radio"]:enabled').its('length').should('be.gte', 1);
};

const checkTransportSectionIsInteractive = (transportState: 'unselected' | 'selected') => {
    cy.getByTID([TIDs.pages_order_transport], { timeout: 10000 }).should(($transportSection) => {
        if (transportState === 'unselected') {
            expect(
                $transportSection.find('input[type="radio"]:checked').length,
                'outgoing selected transport removed',
            ).to.equal(0);
        }

        const enabledTransportRadiosCount = $transportSection.find('input[type="radio"]:enabled').length;
        const enabledTransportGroupButtonsCount = $transportSection.find(
            `[data-tid="${TIDs.transport_group_button}"]:enabled`,
        ).length;

        expect(enabledTransportRadiosCount + enabledTransportGroupButtonsCount).to.be.gte(1);
    });
};

export const waitForTransportAndPaymentToBeInteractive = (paymentState: 'absent' | 'available') => {
    cy.getByTID([TIDs.loader_overlay], { timeout: 10000 }).should('not.exist');
    checkTransportSectionIsInteractive(paymentState === 'absent' ? 'unselected' : 'selected');

    if (paymentState === 'absent') {
        cy.getByTID([TIDs.pages_order_payment]).should('not.exist');

        return;
    }

    cy.getByTID([TIDs.pages_order_payment]).should('be.visible');
    checkSectionHasEnabledRadios(TIDs.pages_order_payment);
};

export const changeDayOfWeekInTransportsApiResponse = (dayOfWeek: number) => {
    cy.intercept('POST', '/graphql/TransportsFullQuery', (req) => {
        req.reply((response) => {
            response?.body?.data?.transports?.forEach(
                (transport: TypeTransportWithAvailablePaymentsAndStoresFragment) => {
                    transport?.stores?.edges?.forEach((edge) => {
                        if (edge?.node?.openingHours) {
                            edge.node.openingHours.status = 'OPEN' as TypeStoreOpeningStatusEnum;
                            edge.node.openingHours.dayOfWeek = dayOfWeek;
                            edge.node.openingHours.openingHoursOfDays = getStaticOpeningHoursOfDays();
                        }
                    });
                },
            );
        });
    });
};

export const changeDayOfWeekInChangeTransportMutationResponse = (dayOfWeek: number) => {
    cy.intercept('POST', '/graphql/ChangeTransportInCartMutation', (req) => {
        req.reply((response) => {
            (
                response?.body?.data?.ChangeTransportInCart
                    ?.transport as TypeTransportWithAvailablePaymentsAndStoresFragment
            )?.stores?.edges?.forEach((edge) => {
                if (edge?.node?.openingHours) {
                    edge.node.openingHours.status = 'OPEN' as TypeStoreOpeningStatusEnum;
                    edge.node.openingHours.dayOfWeek = dayOfWeek;
                    edge.node.openingHours.openingHoursOfDays = getStaticOpeningHoursOfDays();
                }
            });
        });
    });
};

export const getStaticOpeningHoursOfDays = (): TypeOpeningHoursOfDay[] => [
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-19T00:00:00+01:00',
        dayOfWeek: 1,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '06:00',
                closingTime: '11:00',
            },
            {
                __typename: 'OpeningHoursRange',
                openingTime: '13:00',
                closingTime: '15:00',
            },
        ],
    },
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-20T00:00:00+01:00',
        dayOfWeek: 2,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '07:00',
                closingTime: '11:00',
            },
            {
                __typename: 'OpeningHoursRange',
                openingTime: '13:00',
                closingTime: '15:00',
            },
        ],
    },
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-21T00:00:00+01:00',
        dayOfWeek: 3,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '08:00',
                closingTime: '11:00',
            },
            {
                __typename: 'OpeningHoursRange',
                openingTime: '13:00',
                closingTime: '15:00',
            },
        ],
    },
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-22T00:00:00+01:00',
        dayOfWeek: 4,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '09:00',
                closingTime: '11:00',
            },
            {
                __typename: 'OpeningHoursRange',
                openingTime: '13:00',
                closingTime: '15:00',
            },
        ],
    },
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-23T00:00:00+01:00',
        dayOfWeek: 5,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '10:00',
                closingTime: '11:00',
            },
            {
                __typename: 'OpeningHoursRange',
                openingTime: '13:00',
                closingTime: '15:00',
            },
        ],
    },
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-24T00:00:00+01:00',
        dayOfWeek: 6,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '08:00',
                closingTime: '11:00',
            },
        ],
    },
    {
        __typename: 'OpeningHoursOfDay',
        date: '2024-02-25T00:00:00+01:00',
        dayOfWeek: 7,
        openingHoursRanges: [
            {
                __typename: 'OpeningHoursRange',
                openingTime: '09:00',
                closingTime: '11:00',
            },
        ],
    },
];

export const changeExpectedDeliveryDateMessagesToStaticDemodata = () => {
    cy.get('body').then(($body) => {
        // the "Delivery" vs "Personal pickup" wording is deterministic, only the rest varies with the run day
        $body.find(`[data-tid="${TIDs.expected_delivery_date_message}"]`).each((_, messageElement) => {
            const isPersonalPickupMessage = !!messageElement.textContent?.startsWith(
                translations.transport.personalPickup,
            );

            Cypress.$(messageElement).text(
                isPersonalPickupMessage
                    ? staticData.expectedPersonalPickupDateMessage
                    : staticData.expectedDeliveryDateMessage,
            );
        });
    });
};

export const removePaymentSelectionUsingButton = () => {
    cy.getByTID([TIDs.reset_payment_button]).click();
};

export const removeTransportSelectionUsingButton = () => {
    cy.getByTID([TIDs.reset_transport_button]).click();
};

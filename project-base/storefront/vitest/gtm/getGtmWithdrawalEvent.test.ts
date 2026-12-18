import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmWithdrawalType } from 'gtm/enums/GtmWithdrawalType';
import { getGtmWithdrawalEvent } from 'gtm/factories/getGtmWithdrawalEvent';
import { describe, expect, test } from 'vitest';

describe('getGtmWithdrawalEvent', () => {
    test('should create withdrawal event with order number as ecommerce id and the withdrawal type', () => {
        expect(getGtmWithdrawalEvent('T12345', GtmWithdrawalType.confirm)).toStrictEqual({
            event: GtmEventType.withdrawal,
            ecommerce: {
                id: 'T12345',
                type: 'confirm',
            },
            _clear: true,
        });
    });
});

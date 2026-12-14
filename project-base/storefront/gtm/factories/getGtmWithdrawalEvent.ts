import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmWithdrawalType } from 'gtm/enums/GtmWithdrawalType';
import { GtmWithdrawalEventType } from 'gtm/types/events';

export const getGtmWithdrawalEvent = (
    orderNumber: string,
    withdrawalType: GtmWithdrawalType,
): GtmWithdrawalEventType => ({
    event: GtmEventType.withdrawal,
    ecommerce: {
        id: orderNumber,
        type: withdrawalType,
    },
    _clear: true,
});

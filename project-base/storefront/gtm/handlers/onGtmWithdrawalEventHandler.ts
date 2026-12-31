import { GtmWithdrawalType } from 'gtm/enums/GtmWithdrawalType';
import { getGtmWithdrawalEvent } from 'gtm/factories/getGtmWithdrawalEvent';
import { gtmSafePushEvent } from 'gtm/utils/gtmSafePushEvent';

export const onGtmWithdrawalEventHandler = (orderNumber: string, withdrawalType: GtmWithdrawalType): void => {
    gtmSafePushEvent(getGtmWithdrawalEvent(orderNumber, withdrawalType));
};

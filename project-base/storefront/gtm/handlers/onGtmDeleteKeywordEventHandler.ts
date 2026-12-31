import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { getGtmDeleteKeywordEvent } from 'gtm/factories/getGtmDeleteKeywordEvent';
import { gtmSafePushEvent } from 'gtm/utils/gtmSafePushEvent';

export const onGtmDeleteKeywordEventHandler = (type: GtmDeleteKeywordType, keyword: string): void => {
    gtmSafePushEvent(getGtmDeleteKeywordEvent(type, keyword));
};

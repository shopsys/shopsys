import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmDeleteKeywordEventType } from 'gtm/types/events';

export const getGtmDeleteKeywordEvent = (type: GtmDeleteKeywordType, keyword: string): GtmDeleteKeywordEventType => ({
    event: GtmEventType.delete_keyword,
    eventParameters: {
        type,
        keyword,
    },
    _clear: true,
});

import { StoreOrPacketeryPoint } from './types';

type ExceptionDays = StoreOrPacketeryPoint['openingHours']['exceptionDays'];
type ExceptionDay = NonNullable<ExceptionDays>[number];

/** Finds the exception day of a Packeta point, whose opening hours apply instead of the regular ones, by a YYYY-MM-DD date */
export const findExceptionDay = (exceptionDays: ExceptionDays, formattedDate: string): ExceptionDay | null =>
    // the widget reports the exception days as date-times like 2026-12-24T00:00:00, only their dates matter
    exceptionDays?.find(
        ({ from, to }) => from.split('T')[0] <= formattedDate && formattedDate <= (to ?? from).split('T')[0],
    ) ?? null;

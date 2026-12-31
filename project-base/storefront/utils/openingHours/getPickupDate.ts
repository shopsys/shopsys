/** Undefined when no pickup is planned, null when its date is not known */
export const getPickupDate = (expectedDeliveryDate: string | null | undefined): Date | null | undefined =>
    typeof expectedDeliveryDate === 'string' ? new Date(expectedDeliveryDate) : expectedDeliveryDate;

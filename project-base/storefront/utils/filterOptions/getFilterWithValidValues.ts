import { FilterOptionsUrlQueryType } from 'types/productFilter';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type UnknownObject = Record<string, unknown>;

const isObject = (value: unknown): value is UnknownObject =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isUuid = (value: unknown): value is string => typeof value === 'string' && UUID_PATTERN.test(value);

const getValidNumber = (value: unknown) => (Number.isFinite(value) ? value : undefined);

const getValidBoolean = (value: unknown) => (typeof value === 'boolean' ? value : undefined);

const getValidItems = <T>(items: unknown, getValidItem: (item: unknown) => T | undefined): T[] | undefined => {
    if (!Array.isArray(items)) {
        return undefined;
    }

    const validItems = items.map(getValidItem).filter((item) => item !== undefined);

    return validItems.length > 0 || items.length === 0 ? validItems : undefined;
};

const getValidUuids = (uuids: unknown) => getValidItems(uuids, (uuid) => (isUuid(uuid) ? uuid : undefined));

const removeInvalidValue = (object: UnknownObject, key: string, getValidValue: (value: unknown) => unknown) => {
    if (!(key in object)) {
        return;
    }

    const validValue = getValidValue(object[key]);

    if (validValue === undefined) {
        delete object[key];
    } else {
        object[key] = validValue;
    }
};

const getValidParameter = (parameter: unknown): UnknownObject | undefined => {
    if (!isObject(parameter) || !isUuid(parameter.parameter)) {
        return undefined;
    }

    const validParameter = { ...parameter };
    removeInvalidValue(validParameter, 'values', getValidUuids);
    removeInvalidValue(validParameter, 'minimalValue', getValidNumber);
    removeInvalidValue(validParameter, 'maximalValue', getValidNumber);

    const hasValues = Array.isArray(validParameter.values) && validParameter.values.length > 0;
    const hasRange = 'minimalValue' in validParameter || 'maximalValue' in validParameter;

    return hasValues || hasRange ? validParameter : undefined;
};

export const getFilterWithValidValues = (filter: unknown): FilterOptionsUrlQueryType | null => {
    if (!isObject(filter)) {
        return null;
    }

    const validFilter = { ...filter };
    removeInvalidValue(validFilter, 'brands', getValidUuids);
    removeInvalidValue(validFilter, 'flags', getValidUuids);
    removeInvalidValue(validFilter, 'minimalPrice', getValidNumber);
    removeInvalidValue(validFilter, 'maximalPrice', getValidNumber);
    removeInvalidValue(validFilter, 'onlyInStock', getValidBoolean);
    removeInvalidValue(validFilter, 'parameters', (parameters) => getValidItems(parameters, getValidParameter));

    if (JSON.stringify(validFilter) === JSON.stringify(filter)) {
        return filter as FilterOptionsUrlQueryType;
    }

    return Object.keys(validFilter).length > 0 ? (validFilter as FilterOptionsUrlQueryType) : null;
};

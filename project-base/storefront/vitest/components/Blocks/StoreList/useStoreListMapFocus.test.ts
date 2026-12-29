import { renderHook } from '@testing-library/react';
import { useStoreListMapFocus } from 'components/Blocks/StoreList/useStoreListMapFocus';
import type { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { describe, expect, test } from 'vitest';

const createStore = (latitude: string | null, longitude: string | null) =>
    ({ identifier: `${latitude}-${longitude}`, latitude, longitude }) as StoreOrPacketeryPoint;

const ostrava = createStore('49.85', '18.29');
const olomouc = createStore('49.59', '17.25');
const visitor = { latitude: 49.66, longitude: 18.2 };
const brno = { latitude: 49.19, longitude: 16.6 };
const ostravaPoint = { latitude: 49.85, longitude: 18.29 };
const olomoucPoint = { latitude: 49.59, longitude: 17.25 };

const renderMapFocus = (initialProps: Parameters<typeof useStoreListMapFocus>[0]) =>
    renderHook((props: Parameters<typeof useStoreListMapFocus>[0]) => useStoreListMapFocus(props), { initialProps });

describe('useStoreListMapFocus', () => {
    test('shows all stores without an origin and the origin with its nearest store otherwise', () => {
        const { result, rerender } = renderMapFocus({ origin: null, nearestStore: ostrava, isOverviewKept: false });

        expect(result.current).toEqual([]);

        rerender({ origin: visitor, nearestStore: ostrava, isOverviewKept: false });
        expect(result.current).toEqual([visitor, ostravaPoint]);
    });

    test('shows only the origin when the nearest store has no coordinates', () => {
        const { result } = renderMapFocus({
            origin: visitor,
            nearestStore: createStore(null, null),
            isOverviewKept: false,
        });

        expect(result.current).toEqual([visitor]);
    });

    test('keeps the overview until the stores match the new origin', () => {
        const { result, rerender } = renderMapFocus({ origin: null, nearestStore: ostrava, isOverviewKept: false });

        rerender({ origin: brno, nearestStore: ostrava, isOverviewKept: true });
        expect(result.current).toEqual([]);

        rerender({ origin: brno, nearestStore: olomouc, isOverviewKept: false });
        expect(result.current).toEqual([brno, olomoucPoint]);
    });

    test('keeps the same points for the same places, so the map does not move back after the visitor has moved it', () => {
        const { result, rerender } = renderMapFocus({
            origin: visitor,
            nearestStore: ostrava,
            isOverviewKept: false,
        });
        const focusPoints = result.current;

        rerender({ origin: { ...visitor }, nearestStore: { ...ostrava }, isOverviewKept: false });

        expect(result.current).toBe(focusPoints);
    });
});

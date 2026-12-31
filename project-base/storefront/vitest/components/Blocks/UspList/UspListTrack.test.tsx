import { render, screen } from '@testing-library/react';
import { UspListTrack } from 'components/Blocks/UspList/UspListTrack';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ isDesktop: false as boolean | undefined }));

vi.mock('utils/ui/useMediaMin', () => ({ useMediaMin: () => mocks.isDesktop }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

describe('UspListTrack', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe = vi.fn();
                disconnect = vi.fn();
            },
        );

        return () => vi.unstubAllGlobals();
    });

    test.each([
        { description: 'below the desktop width', isDesktop: false },
        { description: 'before the width is known', isDesktop: undefined },
    ])('can be focused under its name $description', ({ isDesktop }) => {
        mocks.isDesktop = isDesktop;

        render(<UspListTrack>Fast delivery</UspListTrack>);

        expect(screen.getByRole('region', { name: 'Shopping benefits' })).toHaveAttribute('tabindex', '0');
    });

    test('is not a keyboard stop on desktop, where all items fit', () => {
        mocks.isDesktop = true;

        render(<UspListTrack>Fast delivery</UspListTrack>);

        expect(screen.getByRole('region', { name: 'Shopping benefits' })).not.toHaveAttribute('tabindex');
    });
});

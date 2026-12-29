import { render } from '@testing-library/react';
import { LoginFormSkeleton } from 'components/Blocks/Login/LoginFormSkeleton';
import { TypeLoginTypeEnum } from 'graphql/types';
import { describe, expect, test, vi } from 'vitest';

const settings = vi.hoisted(() => ({ socialNetworkLoginConfig: [] as string[] }));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: { settings } }],
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const getSkeletonBlockCount = (socialNetworks: TypeLoginTypeEnum[]) => {
    settings.socialNetworkLoginConfig = socialNetworks;
    const { container } = render(<LoginFormSkeleton />);

    return container.querySelectorAll('.custom-loading-skeleton').length;
};

describe('LoginFormSkeleton', () => {
    test('reserves space for the divider and every configured social network', () => {
        const formBlockCount = getSkeletonBlockCount([]);
        const dividerBlockCount = 1;

        expect(getSkeletonBlockCount([TypeLoginTypeEnum.Google])).toBe(formBlockCount + dividerBlockCount + 1);
        expect(getSkeletonBlockCount([TypeLoginTypeEnum.Google, TypeLoginTypeEnum.Seznam])).toBe(
            formBlockCount + dividerBlockCount + 2,
        );
    });
});

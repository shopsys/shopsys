import { render, screen } from '@testing-library/react';
import { ConfirmationPageContent } from 'components/Blocks/ConfirmationPage/ConfirmationPageContent';
import { StoreExpandedInfo } from 'components/Blocks/StoreList/StoreExpandedInfo';
import { NotificationBars } from 'components/Layout/NotificationBars/NotificationBars';
import { BlogCategoryHeader } from 'components/Pages/BlogCategory/BlogCategoryHeader';
import { ContactContent } from 'components/Pages/Contact/ContactContent';
import { PersonalDataExportContent } from 'components/Pages/PersonalData/Export/PersonalDataExportContent';
import { PersonalDataOverviewContent } from 'components/Pages/PersonalData/Overview/PersonalDataOverviewContent';
import { StoreDetailContent } from 'components/Pages/StoreDetail/StoreDetailContent';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import { TypeStoreDetailFragment } from 'graphql/requests/stores/fragments/StoreDetailFragment.generated';
import { ReactElement } from 'react';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

const { HTML_WITH_IMAGE } = vi.hoisted(() => ({
    HTML_WITH_IMAGE: 'Text <img alt="Photo" src="/content/wysiwyg/photo.jpg">',
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/auth/useIsUserLoggedIn', () => ({ useIsUserLoggedIn: () => false }));
vi.mock('utils/auth/useLogout', () => ({ useLogout: () => vi.fn() }));
vi.mock('connectors/customer/CurrentCustomer', () => ({ useCurrentCustomerData: () => undefined }));
vi.mock('components/Blocks/OpeningHours/OpeningHours', () => ({ OpeningHours: () => null }));
vi.mock('components/Blocks/OpeningHours/OpeningStatus', () => ({ OpeningStatus: () => null }));
vi.mock('components/Forms/Button/LinkButton', () => ({ LinkButton: () => null }));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: { settings: { contactFormMainText: HTML_WITH_IMAGE } } }],
}));

vi.mock('graphql/requests/contact/mutations/ContactFormMutation.generated', () => ({
    useContactFormMutation: () => [{}, vi.fn()],
}));

vi.mock('graphql/requests/personalData/mutations/PersonalDataRequestMutation.generated', () => ({
    usePersonalDataRequestMutation: () => [{}, vi.fn()],
}));

vi.mock('utils/useNotificationBarRevalidation', () => ({
    useNotificationBarsWithRevalidation: () => ({
        activeNotificationBars: [{ uuid: 'notice', text: HTML_WITH_IMAGE, rgbColor: '#ffffff' }],
    }),
}));

const storeListItem = { description: HTML_WITH_IMAGE, openingHours: {} } as StoreOrPacketeryPoint;

const getStoreDetail = (texts: Partial<TypeStoreDetailFragment>) =>
    ({ country: {}, openingHours: {}, seo: {}, storeImages: [], ...texts }) as unknown as TypeStoreDetailFragment;

test.each<[string, number, () => ReactElement]>([
    [
        'blog category',
        1920,
        () => <BlogCategoryHeader description={HTML_WITH_IMAGE} heading="Blog" image={null} imageAlt="" />,
    ],
    ['store description', 1440, () => <StoreDetailContent store={getStoreDetail({ description: HTML_WITH_IMAGE })} />],
    ['store directions', 1440, () => <StoreDetailContent store={getStoreDetail({ directions: HTML_WITH_IMAGE })} />],
    [
        'store list',
        1440,
        () => (
            <StoreExpandedInfo
                isSelected={false}
                keyName="store"
                shouldShowSelectButton={false}
                store={storeListItem}
            />
        ),
    ],
    ['contact form', 1440, () => <ContactContent />],
    [
        'order confirmation',
        1920,
        () => <ConfirmationPageContent content={HTML_WITH_IMAGE} heading="Order" headingIcon="i" />,
    ],
    ['personal data export', 1440, () => <PersonalDataExportContent contentSiteText={HTML_WITH_IMAGE} />],
    ['personal data overview', 1440, () => <PersonalDataOverviewContent contentSiteText={HTML_WITH_IMAGE} />],
    ['notification bar', 1920, () => <NotificationBars />],
])('offers a resized image from the editor in the text of the %s', (_, variantWidth, renderContent) => {
    render(<DomainConfigProvider domainConfig={defaultTestDomainConfig}>{renderContent()}</DomainConfigProvider>);

    expect(screen.getByAltText('Photo')).toHaveAttribute('src', '/content/wysiwyg/photo.jpg');
    expect(screen.getByAltText('Photo')).toHaveAttribute('srcset', `/content/wysiwyg/photo.jpg?width=${variantWidth}`);
});

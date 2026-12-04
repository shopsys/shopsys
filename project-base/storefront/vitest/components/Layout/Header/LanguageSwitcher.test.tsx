import * as envConfig from 'envConfig';
import { fireEvent, render, screen } from '@testing-library/react';
import { LanguageSwitcher } from 'components/Layout/Header/LanguageSwitcher';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import { expect, test, vi } from 'vitest';
import { defaultTestConfig, defaultTestDomainConfig } from '../../../helpers/mockPublicConfig';

const { useSettingsQuery } = vi.hoisted(() => ({ useSettingsQuery: vi.fn() }));
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({ useSettingsQuery }));

test('offers translated pages and falls back to the target homepage, including a locale subpath', async () => {
    useSettingsQuery.mockReturnValue([{ data: { settings: { seo: { alternativeDomainIds: [2, 3] } } } }]);
    const slovakDomain = { ...defaultTestConfig.domains[2], url: 'https://test1.example.com/sk/' };
    vi.spyOn(envConfig, 'getPublicConfigProperty').mockReturnValue([
        defaultTestDomainConfig,
        defaultTestConfig.domains[1],
        slovakDomain,
        { ...defaultTestDomainConfig, domainId: 4, defaultLocale: 'de' },
    ]);
    render(
        <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
            <LanguageSwitcher hreflangLinks={[{ hreflang: 'cs', href: 'https://test2.example.com/vyrobek/' }]} />
        </DomainConfigProvider>,
    );

    const trigger = screen.getByRole('button', { name: /Change language: EN$/i });
    expect(trigger).toHaveTextContent(/^EN$/);
    fireEvent.click(trigger);

    expect(await screen.findByRole('link', { name: /^čeština$/i })).toHaveAttribute(
        'href',
        'https://test2.example.com/vyrobek/',
    );
    expect(screen.getByRole('link', { name: /^slovenčina$/i })).toHaveAttribute('href', slovakDomain.url);
    expect(screen.getByText('English').closest('[aria-current="true"]')).toHaveTextContent(/^English$/);
    expect(screen.getAllByRole('link')).toHaveLength(2);
});

test('hides the switcher when the current domain has no alternatives in its group', () => {
    useSettingsQuery.mockReturnValue([{ data: { settings: { seo: { alternativeDomainIds: [] } } } }]);
    vi.spyOn(envConfig, 'getPublicConfigProperty').mockReturnValue(defaultTestConfig.domains);
    render(
        <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
            <LanguageSwitcher />
        </DomainConfigProvider>,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

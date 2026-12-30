import * as envConfig from 'envConfig';
import { fireEvent, screen } from '@testing-library/react';
import { LanguageSwitcher } from 'components/Layout/Header/LanguageSwitcher';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import { expect, test, vi } from 'vitest';
import { renderWithTooltipProvider as render } from 'vitest/helpers/renderWithTooltipProvider';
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
    expect(screen.getByRole('link', { name: /^slovenčina$/i })).toHaveAttribute('href', 'https://test1.example.com/sk');
    expect(screen.getByText('English').closest('[aria-current="true"]')).toHaveTextContent(/^English$/);
    expect(screen.getAllByRole('link')).toHaveLength(2);
});

test('ignores similar locale paths and links to the homepage without a trailing slash', async () => {
    useSettingsQuery.mockReturnValue([{ data: { settings: { seo: { alternativeDomainIds: [3] } } } }]);
    const homepage = 'https://test1.example.com/sk';
    vi.spyOn(envConfig, 'getPublicConfigProperty').mockReturnValue([
        defaultTestDomainConfig,
        { ...defaultTestConfig.domains[2], url: `${homepage}/` },
    ]);
    render(
        <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
            <LanguageSwitcher
                hreflangLinks={[
                    { hreflang: 'sk', href: `${homepage}-extra` },
                    { hreflang: 'sk', href: homepage },
                ]}
            />
        </DomainConfigProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Change language: EN$/i }));
    expect(await screen.findByRole('link', { name: /^slovenčina$/i })).toHaveAttribute('href', homepage);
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

test('shows a tooltip on focus and opens the language menu from the compact trigger', async () => {
    useSettingsQuery.mockReturnValue([{ data: { settings: { seo: { alternativeDomainIds: [2] } } } }]);
    vi.spyOn(envConfig, 'getPublicConfigProperty').mockReturnValue(defaultTestConfig.domains);
    render(
        <DomainConfigProvider domainConfig={defaultTestDomainConfig}>
            <LanguageSwitcher isCompact />
        </DomainConfigProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Change language: EN' });
    expect(trigger.textContent).toBe('');
    fireEvent.focus(trigger);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Change language: EN');

    fireEvent.click(trigger);
    expect(await screen.findByRole('dialog', { name: 'Change language' })).toBeVisible();
});

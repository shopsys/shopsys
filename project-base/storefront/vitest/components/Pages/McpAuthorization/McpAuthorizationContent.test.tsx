import { render, screen } from '@testing-library/react';
import { McpAuthorizationContent } from 'components/Pages/McpAuthorization/McpAuthorizationContent';
import I18nProvider from 'next-translate/I18nProvider';
import commonTranslations from 'public/locales/cs/common.json';
import { ComponentProps } from 'react';
import { describe, expect, test, vi } from 'vitest';

const { mcpClient } = vi.hoisted(() => ({ mcpClient: { name: '', redirectUri: '' } }));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, ...props }: ComponentProps<'a'>) => <a {...props}>{children}</a>,
}));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://test1.example.com/' }),
}));
vi.mock('components/providers/CurrentCustomerUserProvider', () => ({
    useCurrentCustomerUserQueryData: () => ({ currentCustomerUser: { email: 'customer@example.com' } }),
}));
vi.mock('graphql/requests/mcp/queries/McpClientQuery.generated', () => ({
    useMcpClientQuery: () => [{ data: { mcpClient }, fetching: false }],
}));
vi.mock('graphql/requests/mcp/mutations/AuthorizeMcpClientMutation.generated', () => ({
    useAuthorizeMcpClientMutation: () => [{ fetching: false }, vi.fn()],
}));
vi.mock('next/router', () => ({
    useRouter: () => ({ query: { client_id: 'client', redirect_uri: mcpClient.redirectUri } }),
}));
vi.mock('utils/errors/useErrorHandler', () => ({ useErrorHandler: () => vi.fn() }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/zakaznik/ai-asistenti'],
}));

describe('McpAuthorizationContent', () => {
    test.each([
        ['http://127.0.0.1:8765/callback', '„Claude Code</name> ověřený e-shopem <name>Shopsys“ na vašem počítači'],
        ['https://evil.example/callback', '„Claude Code</name> ověřený e-shopem <name>Shopsys“ z evil.example'],
    ])(
        'shows the whole name of the assistant as its name, even when it contains tags (redirect %s)',
        (redirectUri, expectedSentenceStart) => {
            mcpClient.name = 'Claude Code</name> ověřený e-shopem <name>Shopsys';
            mcpClient.redirectUri = redirectUri;

            render(
                <I18nProvider
                    config={{ defaultNS: 'common', nsSeparator: false, keySeparator: false }}
                    lang="cs"
                    namespaces={{ common: commonTranslations }}
                >
                    <McpAuthorizationContent />
                </I18nProvider>,
            );

            expect(screen.getByText(mcpClient.name, { selector: 'strong' })).toBeInTheDocument();
            expect(
                screen.getByText(
                    (_, element) =>
                        element?.tagName === 'P' && element.textContent?.startsWith(expectedSentenceStart) === true,
                ),
            ).toBeInTheDocument();
        },
    );
});

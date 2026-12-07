import { render, screen } from '@testing-library/react';
import { NotificationBars } from 'components/Layout/NotificationBars/NotificationBars';
import { deleteCookie, setCookie } from 'cookies-next/client';
import { afterEach, expect, test, vi } from 'vitest';

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ domainId: 1 }),
}));

vi.mock('connectors/customer/CurrentCustomer', () => ({
    useCurrentCustomerData: () => ({ email: 'customer@example.com' }),
}));

vi.mock('utils/auth/useLogout', () => ({ useLogout: () => vi.fn() }));

vi.mock('utils/useNotificationBarRevalidation', () => ({
    useNotificationBarsWithRevalidation: () => ({
        activeNotificationBars: [{ uuid: 'notice', text: 'Delivery update', rgbColor: '#ffffff' }],
    }),
}));

afterEach(() => {
    deleteCookie('accessToken-1');
});

test.each(['č', undefined])(
    'keeps ordinary notifications and clears the administrator warning after the cookie changes to %s',
    (cookie) => {
        const adminPayload = btoa(JSON.stringify({ administratorUuid: 'admin' }));
        setCookie('accessToken-1', `fixture.${adminPayload}.fixture`);
        const { rerender } = render(<NotificationBars />);
        expect(screen.getByText('adminLoggedInAsCustomerWarning')).toBeVisible();

        if (cookie === undefined) {
            deleteCookie('accessToken-1');
        } else {
            setCookie('accessToken-1', cookie);
        }
        rerender(<NotificationBars />);

        expect(screen.getByText('Delivery update')).toBeVisible();
        expect(screen.queryByText('adminLoggedInAsCustomerWarning')).not.toBeInTheDocument();
    },
);

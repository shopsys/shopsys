import { render, screen, within } from '@testing-library/react';
import { CustomerDashboard } from 'components/Pages/Customer/CustomerDashboard';
import { AuthorizationProvider } from 'components/providers/AuthorizationProvider';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import { TypeComplaintStatusEnum, TypeCustomerUserRoleEnum, TypeOrderStatusEnum } from 'graphql/types';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

const queries = vi.hoisted(() => ({ orders: vi.fn(), complaints: vi.fn() }));
vi.mock('graphql/requests/orders/queries/DashboardOrdersQuery.generated', () => ({
    useDashboardOrdersQuery: queries.orders,
}));
vi.mock('graphql/requests/complaints/queries/DashboardComplaintsQuery.generated', () => ({
    useDashboardComplaintsQuery: queries.complaints,
}));
vi.mock('connectors/customer/CurrentCustomer', () => ({
    useCurrentCustomerData: () => ({ uuid: 'customer', companyCustomer: true }),
}));
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({ useSettingsQuery: () => [{}] }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const renderDashboard = (domainIndex: number, roles: TypeCustomerUserRoleEnum[]) =>
    render(
        <DomainConfigProvider domainConfig={defaultTestConfig.domains[domainIndex]}>
            <AuthorizationProvider customerUserRoles={roles}>
                <CustomerDashboard title="Account overview" />
            </AuthorizationProvider>
        </DomainConfigProvider>,
    );

describe('CustomerDashboard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        queries.orders.mockReturnValue([
            {
                data: {
                    orders: {
                        edges: [
                            {
                                node: {
                                    number: 'O123',
                                    hasExternalPayment: true,
                                    hasPaymentInProcess: false,
                                    isPaid: false,
                                    date: '2026-05-01',
                                    status: 'Nová',
                                    statusType: TypeOrderStatusEnum.New,
                                },
                            },
                            {
                                node: {
                                    number: 'O124',
                                    hasExternalPayment: true,
                                    hasPaymentInProcess: false,
                                    isPaid: true,
                                    date: '2026-04-30',
                                    status: 'Done',
                                    statusType: TypeOrderStatusEnum.Done,
                                },
                            },
                        ],
                    },
                    orderStatusCounts: [
                        { status: { type: TypeOrderStatusEnum.New }, count: 2 },
                        { status: { type: TypeOrderStatusEnum.InProgress }, count: 4 },
                        { status: { type: TypeOrderStatusEnum.Done }, count: 7 },
                    ],
                },
            },
        ]);
        queries.complaints.mockReturnValue([
            {
                data: {
                    complaints: {
                        edges: [
                            {
                                node: {
                                    number: 'C123',
                                    date: '2026-05-03',
                                    status: 'Vyřízená',
                                    statusType: TypeComplaintStatusEnum.Resolved,
                                },
                            },
                        ],
                    },
                    complaintStatusCounts: [
                        { status: { type: TypeComplaintStatusEnum.New }, count: 3 },
                        { status: { type: TypeComplaintStatusEnum.Resolved }, count: 5 },
                    ],
                },
            },
        ]);
    });

    test('shows recent records and counts open cases across the full history', () => {
        renderDashboard(0, [TypeCustomerUserRoleEnum.RoleApiCustomerSeesPrices]);
        expect(screen.getByRole('link', { name: 'All orders' })).toHaveAttribute('href', '/customer/orders');
        expect(screen.getByRole('link', { name: 'All complaints' })).toHaveAttribute('href', '/customer/complaints');
        const unpaidOrder = screen.getByText('O123').closest('li')!;
        expect(within(unpaidOrder).getByText('Not paid')).toBeVisible();
        expect(within(screen.getByText('O124').closest('li')!).getByText('Paid')).toBeVisible();
        expect(screen.getByText('Open orders')).toHaveTextContent('Open orders 6');
        expect(screen.getByText('Open complaints')).toHaveTextContent('Open complaints 3');
        expect(screen.getByText('O123')).toHaveAttribute('href', '/customer/order-detail?orderNumber=O123');
        expect(screen.getByText('C123')).toHaveAttribute('href', '/customer/complaint-detail?complaintNumber=C123');
        expect(screen.getByText('Nová')).toHaveClass('bg-status-badge-bg-info');
        expect(screen.getByText('Vyřízená')).toHaveClass('bg-status-badge-bg-success');
        expect(screen.queryByText('Customer users')).not.toBeInTheDocument();
    });

    test('hides the list link only in the empty section', () => {
        queries.orders.mockReturnValue([{ data: { orders: { edges: [] }, orderStatusCounts: [] } }]);

        renderDashboard(0, []);

        expect(screen.getByText('You have no orders')).toBeVisible();
        expect(screen.queryByRole('link', { name: 'All orders' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'All complaints' })).toBeVisible();
    });

    test('only requests and links the areas accessible to a company user', () => {
        renderDashboard(1, [
            TypeCustomerUserRoleEnum.RoleApiCompanyOrdersView,
            TypeCustomerUserRoleEnum.RoleApiManageCustomers,
        ]);
        expect(queries.orders).toHaveBeenCalledWith(expect.objectContaining({ pause: false }));
        expect(queries.complaints).toHaveBeenCalledWith(expect.objectContaining({ pause: true }));
        expect(screen.queryByText('Not paid')).not.toBeInTheDocument();
        expect(screen.queryByText('Recent complaints')).not.toBeInTheDocument();
        expect(screen.getByText('Customer users')).toHaveAttribute('href', '/zakaznik/uzivatele');
        expect(screen.getByText('O123')).toHaveAttribute('href', '/zakaznik/detail-objednavky?orderNumber=O123');
    });

    test('announces initial loading while keeping cached records visible during a refresh', () => {
        queries.orders.mockReturnValue([{ fetching: true }]);
        queries.complaints.mockReturnValue([
            {
                fetching: true,
                data: {
                    complaints: {
                        edges: [
                            {
                                node: {
                                    number: 'C123',
                                    date: '2026-05-03',
                                    status: 'Resolved',
                                    statusType: TypeComplaintStatusEnum.Resolved,
                                },
                            },
                        ],
                    },
                    complaintStatusCounts: [],
                },
            },
        ]);

        renderDashboard(0, []);
        expect(screen.getByRole('status')).toHaveTextContent('Page loading');
        expect(screen.queryByText('You have no orders')).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'All orders' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'All complaints' })).toBeVisible();
        expect(screen.getByText('C123')).toBeVisible();
    });

    test('keeps the other section available when one request fails', () => {
        queries.orders.mockReturnValue([{ error: new Error('Orders unavailable') }]);
        queries.complaints.mockReturnValue([{ data: { complaints: { edges: [] }, complaintStatusCounts: [] } }]);
        renderDashboard(0, []);
        expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong.');
        expect(screen.getByText('You have no complaints')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'All complaints' })).not.toBeInTheDocument();
        expect(screen.getByText('Open complaints')).toHaveTextContent('Open complaints 0');
    });
});

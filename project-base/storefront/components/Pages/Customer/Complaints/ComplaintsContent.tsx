import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { DocumentIcon } from 'components/Basic/Icon/DocumentIcon';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { SkeletonModuleCustomerComplaints } from 'components/Blocks/Skeleton/SkeletonModuleCustomerComplaints';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { DEFAULT_ORDERS_SIZE } from 'config/constants';
import { TIDs } from 'cypress/tids';
import { TypeComplaintListItemFragment } from 'graphql/requests/complaints/fragments/ComplaintListItemFragment.generated';
import { useRouter } from 'next/router';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { ComplaintItem } from './ComplaintItem';
import { clearComplaintListFilters } from './ComplaintsFilter';

type ComplaintsContentProps = {
    areComplaintsFetching: boolean;
    items: TypeComplaintListItemFragment[] | undefined;
    filteredTotalCount: number | undefined;
    hasNextPage: boolean | undefined;
    hasActiveFilters: boolean;
    hasActiveStatus: boolean;
};

export const ComplaintsContent: FC<ComplaintsContentProps> = ({
    areComplaintsFetching,
    items,
    filteredTotalCount,
    hasNextPage,
    hasActiveFilters,
    hasActiveStatus,
}) => {
    const { t } = useTranslation();
    const router = useRouter();
    const { url } = useDomainConfig();
    const [ordersUrl] = getInternationalizedStaticUrls(['/customer/orders'], url);

    if (!areComplaintsFetching && items?.length === 0) {
        const emptyContent = getEmptyContent(t, hasActiveFilters, hasActiveStatus);

        const isFiltered = hasActiveFilters || hasActiveStatus;

        return (
            <EmptyState description={emptyContent.description} icon={DocumentIcon} title={emptyContent.title}>
                {isFiltered ? (
                    <Button onClick={() => clearComplaintListFilters(router)}>{t('Clear filters')}</Button>
                ) : (
                    <LinkButton href={ordersUrl} type="orderList">
                        {t('My orders')}
                    </LinkButton>
                )}
            </EmptyState>
        );
    }

    return (
        <>
            {areComplaintsFetching || items === undefined ? (
                <SkeletonModuleCustomerComplaints />
            ) : (
                <VerticalStack gap="sm" data-tid={TIDs.complaints_list}>
                    {items.map((item) => (
                        <ComplaintItem key={item.uuid} complaintItem={item} />
                    ))}
                </VerticalStack>
            )}

            {filteredTotalCount !== undefined && (
                <Pagination hasNextPage={hasNextPage} pageSize={DEFAULT_ORDERS_SIZE} totalCount={filteredTotalCount} />
            )}
        </>
    );
};

const getEmptyContent = (
    t: ReturnType<typeof useTranslation>['t'],
    hasActiveFilters: boolean,
    hasActiveStatus: boolean,
) => {
    if (hasActiveFilters) {
        return {
            title: t('No complaints match your filters'),
            description: t('Try adjusting or clearing your filters to see more complaints.'),
        };
    }

    if (hasActiveStatus) {
        return {
            title: t('No complaints in this status'),
            description: t('Try switching to another status to see more complaints.'),
        };
    }

    return {
        title: t('You have no complaints'),
        description: t('You can file a complaint from your order detail.'),
    };
};

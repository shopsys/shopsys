import { TypeComplaintOrderedItemFragment } from 'graphql/requests/complaints/fragments/ComplaintOrderedItemFragment.generated';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useRef } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { UrlQueries } from 'types/urlQueries';
import { getQueryWithoutSlugTypeParameterFromParsedUrlQuery } from 'utils/parsing/getQueryWithoutSlugTypeParameterFromParsedUrlQuery';
import { getStringFromUrlQuery } from 'utils/parsing/getStringFromUrlQuery';
import { CREATE_COMPLAINT_ORDER_ITEM_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { pushQueries } from 'utils/queryParams/pushQueries';

const CreateComplaintPopup = dynamic(
    () => import('components/Blocks/Popup/CreateComplaintPopup').then((component) => component.CreateComplaintPopup),
    {
        ssr: false,
    },
);

export const useOpenCreateComplaintPopupFromUrl = (items: TypeComplaintOrderedItemFragment[] | undefined): void => {
    const router = useRouter();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const wasCreateComplaintRequestHandledRef = useRef(false);
    const requestedOrderItemUuid = getStringFromUrlQuery(
        router.query[CREATE_COMPLAINT_ORDER_ITEM_QUERY_PARAMETER_NAME],
    );

    useEffect(() => {
        const isCreateComplaintRequestPending =
            !wasCreateComplaintRequestHandledRef.current && requestedOrderItemUuid !== '' && items !== undefined;

        if (!isCreateComplaintRequestPending) {
            return;
        }

        wasCreateComplaintRequestHandledRef.current = true;
        // drop the order item from the URL so closing the popup and refreshing does not reopen it
        const queryWithoutOrderItem: UrlQueries = {
            ...(getQueryWithoutSlugTypeParameterFromParsedUrlQuery(router.query) as UrlQueries),
            [CREATE_COMPLAINT_ORDER_ITEM_QUERY_PARAMETER_NAME]: undefined,
        };
        const complainableRequestedOrderItem = items.find(
            (item) => item.uuid === requestedOrderItemUuid && item.remainingComplaintQuantity > 0,
        );

        const openRequestedComplaintPopup = () => {
            if (complainableRequestedOrderItem === undefined) {
                return;
            }

            updatePortalContent(
                <CreateComplaintPopup
                    orderItem={complainableRequestedOrderItem}
                    orderUuid={complainableRequestedOrderItem.order.uuid}
                />,
            );
        };

        // the popup is opened after the URL is changed, because a change of the URL closes any open popup
        void pushQueries(router, queryWithoutOrderItem).then(openRequestedComplaintPopup);
    }, [items, requestedOrderItemUuid, router, updatePortalContent]);
};

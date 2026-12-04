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
        if (wasCreateComplaintRequestHandledRef.current || requestedOrderItemUuid === '' || items === undefined) {
            return;
        }

        wasCreateComplaintRequestHandledRef.current = true;
        // drop the order item from the URL so closing the popup and refreshing does not reopen it
        const queryWithoutOrderItem: UrlQueries = {
            ...(getQueryWithoutSlugTypeParameterFromParsedUrlQuery(router.query) as UrlQueries),
            [CREATE_COMPLAINT_ORDER_ITEM_QUERY_PARAMETER_NAME]: undefined,
        };
        const requestedOrderItem = items.find((item) => item.uuid === requestedOrderItemUuid);

        // the popup is opened after the URL is changed, because a change of the URL closes any open popup
        void pushQueries(router, queryWithoutOrderItem).then(() => {
            if (requestedOrderItem === undefined || requestedOrderItem.remainingComplaintQuantity <= 0) {
                return;
            }

            updatePortalContent(
                <CreateComplaintPopup orderItem={requestedOrderItem} orderUuid={requestedOrderItem.order.uuid} />,
            );
        });
    }, [items, requestedOrderItemUuid, router, updatePortalContent]);
};

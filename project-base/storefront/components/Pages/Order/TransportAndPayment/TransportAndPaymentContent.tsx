import { OrderAction } from 'components/Blocks/OrderAction/OrderAction';
import { OrderContentWrapper } from 'components/Blocks/OrderContentWrapper/OrderContentWrapper';
import { OrderLayout } from 'components/Layout/OrderLayout';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { useTransportsQuery } from 'graphql/requests/transports/queries/TransportsQuery.generated';
import { TypeProductTypeEnum } from 'graphql/types';
import { useEffect, useEffectEvent } from 'react';
import { usePersistStore } from 'store/usePersistStore';
import { getTransportAndPaymentValidationMessages } from 'utils/cart/getTransportAndPaymentValidationMessages';
import { useChangePaymentInCart } from 'utils/cart/useChangePaymentInCart';
import { useChangeTransportInCart } from 'utils/cart/useChangeTransportInCart';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { useSelectablePayments } from 'utils/cart/useSelectablePayments';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isEmailTransport } from 'utils/packetery';
import { TransportAndPaymentSelect } from './TransportAndPaymentSelect/TransportAndPaymentSelect';
import {
    useLoadTransportAndPaymentFromLastOrder,
    useTransportAndPaymentPageNavigation,
} from './transportAndPaymentUtils';

export const TransportAndPaymentContent: FC = () => {
    const { t } = useTranslation();
    const cartUuid = usePersistStore((store) => store.cartUuid);
    const { cart, transport, pickupPlace, payment } = useCurrentCart();
    const { hasNoAvailablePayment } = useSelectablePayments();

    const { changeTransportInCart, isChangingTransportInCart } = useChangeTransportInCart();
    const { changePaymentInCart, isChangingPaymentInCart } = useChangePaymentInCart();
    const [{ data: transportsData, fetching: areTransportsFetching }] = useTransportsQuery({
        variables: { cartUuid },
        requestPolicy: 'network-only',
    });

    const [{ data: settingsData }] = useSettingsQuery({ requestPolicy: 'cache-only' });

    const cartItems = cart?.items ?? [];
    const electronicGiftVoucherQuantity = cartItems
        .filter((cartItem) => cartItem.product.productType === TypeProductTypeEnum.ElectronicGiftVoucher)
        .reduce((totalQuantity, cartItem) => totalQuantity + cartItem.quantity, 0);
    const hasElectronicGiftVouchers = electronicGiftVoucherQuantity > 0;
    const cartContainsGiftVoucherProducts = cartItems.some(
        (cartItem) =>
            cartItem.product.productType === TypeProductTypeEnum.ElectronicGiftVoucher ||
            cartItem.product.productType === TypeProductTypeEnum.PrintedGiftVoucher,
    );
    const hasOnlyElectronicGiftVouchers =
        cartItems.length > 0 &&
        cartItems.every((cartItem) => cartItem.product.productType === TypeProductTypeEnum.ElectronicGiftVoucher);
    const isSingularElectronicGiftVoucher = electronicGiftVoucherQuantity === 1;

    const emailTransport = transportsData?.transports.find((transportItem) =>
        isEmailTransport(transportItem.transportTypeCode),
    );

    // the transport selection is replaced by the info box only when the email transport really exists,
    // otherwise the customer would be left with no transport to select and no explanation why
    const isEmailTransportPreselected = hasOnlyElectronicGiftVouchers && emailTransport !== undefined;

    const autoSelectEmailTransport = useEffectEvent(() => {
        if (emailTransport && transport?.uuid !== emailTransport.uuid) {
            changeTransportInCart(emailTransport, null);
        }
    });

    useEffect(() => {
        if (hasOnlyElectronicGiftVouchers && emailTransport) {
            autoSelectEmailTransport();
        }
    }, [hasOnlyElectronicGiftVouchers, emailTransport?.uuid, transport?.uuid]);

    const isNothingLeftToPay = !!cart?.isNothingLeftToPay;

    const [isLoadingTransportAndPaymentFromLastOrder, lastOrderPickupPlace] = useLoadTransportAndPaymentFromLastOrder(
        changeTransportInCart,
        changePaymentInCart,
        isEmailTransportPreselected,
    );
    const validationMessages = getTransportAndPaymentValidationMessages(transport, pickupPlace, payment, t);
    const { goToPreviousStepFromTransportAndPaymentPage, goToNextStepFromTransportAndPaymentPage } =
        useTransportAndPaymentPageNavigation(validationMessages);

    const isCartUpdating = isChangingTransportInCart || isChangingPaymentInCart;
    const shouldShowNextStepSpinner = isCartUpdating && !!transport && !!payment;
    // An incomplete selection keeps the button enabled and its click shows what is missing. Without any available
    // payment there is nothing to complete, the page explains it instead.
    const isNextStepDisabled = isCartUpdating || hasNoAvailablePayment;

    return (
        <OrderLayout
            isFetchingData={isLoadingTransportAndPaymentFromLastOrder || areTransportsFetching}
            page="transport-and-payment"
        >
            <h1 className="sr-only">{t('Transport and payment')}</h1>

            <OrderContentWrapper activeStep={2} isTransportOrPaymentLoading={isCartUpdating}>
                {!!transportsData?.transports.length && (
                    <TransportAndPaymentSelect
                        changePaymentInCart={changePaymentInCart}
                        changeTransportInCart={changeTransportInCart}
                        cartContainsGiftVoucherProducts={cartContainsGiftVoucherProducts}
                        emailTransportDescription={settingsData?.settings?.emailTransportDescription ?? null}
                        giftVouchersExceedPayableAmount={!!cart?.giftVouchersExceedPayableAmount}
                        hasElectronicGiftVouchers={hasElectronicGiftVouchers}
                        isEmailTransportPreselected={isEmailTransportPreselected}
                        isNothingLeftToPay={isNothingLeftToPay}
                        isSingularElectronicGiftVoucher={isSingularElectronicGiftVoucher}
                        isChangingTransportInCart={isChangingTransportInCart}
                        isTransportSelectionLoading={isCartUpdating}
                        lastOrderPickupPlace={lastOrderPickupPlace}
                        transports={transportsData.transports}
                    />
                )}

                <OrderAction
                    backStepClickHandler={goToPreviousStepFromTransportAndPaymentPage}
                    buttonBack={t('Back')}
                    buttonNext={t('Contact information')}
                    isDisabled={isNextStepDisabled}
                    nextStepClickHandler={goToNextStepFromTransportAndPaymentPage}
                    ariaLabelNextStep={t('Continue with order to {{ step }}', {
                        ns: 'accessibility',
                        step: t('Contact information'),
                    })}
                    shouldShowSpinnerOnNextStepButton={shouldShowNextStepSpinner}
                />
            </OrderContentWrapper>
        </OrderLayout>
    );
};

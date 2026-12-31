import { Alert, AlertVariant } from 'components/Basic/Alert/Alert';
import { CheckmarkRoundIcon } from 'components/Basic/Icon/CheckmarkRoundIcon';
import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import { ElementType } from 'react';
import { StyleguideCode, StyleguidePreview, StyleguideRules, StyleguideSpecimen } from './StyleguideElements';

const ALERTS: { variant: AlertVariant; icon: ElementType; title: string; text: string }[] = [
    {
        variant: 'info',
        icon: InfoIcon,
        title: 'Delivery takes longer',
        text: 'Some of the products are shipped from the supplier.',
    },
    {
        variant: 'success',
        icon: CheckmarkRoundIcon,
        title: 'Paid by a gift voucher',
        text: 'The whole order is covered by the voucher.',
    },
    {
        variant: 'warning',
        icon: WarningIcon,
        title: 'The order is not paid yet',
        text: 'Finish the payment to send the order.',
    },
    {
        variant: 'error',
        icon: WarningIcon,
        title: 'The stores could not be loaded',
        text: 'Please try again later.',
    },
];

export const StyleguideAlerts: FC = () => (
    <>
        <StyleguidePreview className="flex max-w-2xl flex-col gap-5">
            {ALERTS.map(({ variant, icon, title, text }) => (
                <StyleguideSpecimen key={variant} className="w-full" label={`variant="${variant}"`}>
                    <Alert icon={icon} title={title} variant={variant}>
                        {text}
                    </Alert>
                </StyleguideSpecimen>
            ))}

            <StyleguideSpecimen className="w-full" hint="one line, without a title" label="no title">
                <Alert icon={InfoIcon} variant="info">
                    The prices include VAT.
                </Alert>
            </StyleguideSpecimen>
        </StyleguidePreview>

        <StyleguideRules
            rules={[
                'An alert stays in the page while the situation lasts; the result of an action that the customer only needs to notice is a toast, and a list with nothing to show is an empty state.',
                'The variant says the tone: info for something to know, success for a done or covered step, warning for something the customer should do, error for something that failed.',
                'The 24px icon sits on the first line of the text without a badge around it; the title is optional and bold.',
                <>
                    Give an alert that appears after an action <StyleguideCode>role=&quot;alert&quot;</StyleguideCode>,
                    so screen readers announce it.
                </>,
            ]}
        />
    </>
);

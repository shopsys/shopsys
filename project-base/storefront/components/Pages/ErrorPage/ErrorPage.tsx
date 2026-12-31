import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { Webline } from 'components/Layout/Webline/Webline';
import { ElementType, ReactNode } from 'react';

type ErrorPageProps = {
    icon: ElementType;
    heading: string;
    text: ReactNode;
};

/**
 * An error page says what happened in words and offers the next step (children): the status code itself means
 * nothing to a customer.
 */
export const ErrorPage: FC<ErrorPageProps> = ({ icon, heading, text, children, tid }) => (
    <Webline>
        <EmptyState description={text} icon={icon} size="page" tid={tid} title={heading}>
            {children}
        </EmptyState>
    </Webline>
);

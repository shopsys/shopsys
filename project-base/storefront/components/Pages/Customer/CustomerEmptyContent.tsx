import { ReactNode } from 'react';

type CustomerEmptyContentProps = {
    title: ReactNode;
    description: ReactNode;
};

export const CustomerEmptyContent: FC<CustomerEmptyContentProps> = ({ title, description }) => (
    <div className="bg-background-more flex flex-col items-center gap-2 rounded-xl px-6 py-10 text-center">
        <h2 className="h4">{title}</h2>

        <p className="text-input-placeholder-default text-sm text-balance">{description}</p>
    </div>
);

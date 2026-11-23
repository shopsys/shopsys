import { getPublicConfigProperty } from 'envConfig';
import { Suspense } from 'react';

const shouldUseDefer = getPublicConfigProperty('shouldUseDefer');

export const PageDefer: FC = ({ children }) => {
    if (shouldUseDefer) {
        return <Suspense>{children}</Suspense>;
    }

    return (
        <>
            {children}
            <div className="z-maximum rounded-detail bg-background-error text-text-inverted fixed bottom-5 left-16 p-2 text-sm">
                Defer is turned off
            </div>
        </>
    );
};

import { Image } from 'components/Basic/Image/Image';
import { Button } from 'components/Forms/Button/Button';
import dynamic from 'next/dynamic';
import symfonyImage from '/public/images/symfony.svg';
import { useRequests } from './symfonyDebugToolbarUtils';

interface SymfonyDebugToolbarProps {
    tokenLinkHeader?: string;
    tokenHeader?: string;
}

const RequestsTable = dynamic(
    () =>
        import('components/Basic/SymfonyDebugToolbar/SymfonyDebugToolbarRequestsTable').then(
            (component) => component.RequestsTable,
        ),
    { ssr: false },
);

export const SymfonyDebugToolbar: FC<SymfonyDebugToolbarProps> = ({
    tokenHeader = 'x-debug-token',
    tokenLinkHeader = 'x-debug-token-link',
}) => {
    const { responses, reset } = useRequests(tokenHeader, tokenLinkHeader);

    return (
        <div className="group z-maximum rounded-detail bg-background-most fixed right-2 bottom-2 flex flex-col items-end gap-2 p-3">
            <div className="relative order-2 h-6 w-6">
                <Image alt="Symfony Logo" height={24} src={symfonyImage} width={24} />
                <span className="bg-background-accent text-text-inverted absolute -right-1.25 -bottom-1.25 flex h-4 w-4 items-center justify-center rounded-full text-xs leading-normal font-semibold">
                    {responses.length}
                </span>
            </div>

            {!!responses.length && (
                <div className="order-1 hidden flex-col items-center justify-center gap-2 group-focus-within:flex group-hover:flex">
                    <div className="bg-table-bg-header text-table-bg-default flex items-center justify-between p-3">
                        <div className="mr-2 text-lg font-semibold">Number of requests: {responses.length}</div>

                        <Button size="small" onClick={() => reset()}>
                            Clear
                        </Button>
                    </div>

                    <RequestsTable responses={responses} />
                </div>
            )}
        </div>
    );
};

import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { TIDs } from 'cypress/tids';
import { twMergeCustom } from 'utils/twMerge';

type LoaderWithOverlayProps = {
    isFullScreen?: boolean;
    overlayClassName?: string;
};

// the content under the overlay only fades, so the page stays calm while a part of it is loading
export const LoaderWithOverlay: FC<LoaderWithOverlayProps> = ({
    className,
    overlayClassName,
    isFullScreen = false,
}) => (
    <div
        tid={TIDs.loader_overlay}
        className={twMergeCustom(
            'z-overlay flex w-full items-center justify-center bg-overlay-loading motion-safe:animate-fade-in',
            isFullScreen ? 'fixed inset-0 h-screen' : 'absolute inset-0 h-max min-h-full',
            overlayClassName,
        )}
    >
        <SpinnerIcon className={className} />
    </div>
);

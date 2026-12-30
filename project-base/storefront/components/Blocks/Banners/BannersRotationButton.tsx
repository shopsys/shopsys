import { PauseSimpleIcon } from 'components/Basic/Icon/PauseSimpleIcon';
import { PlaySimpleIcon } from 'components/Basic/Icon/PlaySimpleIcon';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type BannersRotationButtonProps = {
    isRotationOn: boolean;
    onClick: () => void;
};

export const BannersRotationButton: FC<BannersRotationButtonProps> = ({ isRotationOn, onClick }) => {
    const { t } = useTranslation();
    const Icon = isRotationOn ? PauseSimpleIcon : PlaySimpleIcon;
    const label = isRotationOn ? t('Pause banner rotation') : t('Start banner rotation');

    return (
        <button
            aria-label={label}
            // The button lies on an arbitrary image, so its focus ring combines a light and a dark line.
            className="group/rotation absolute right-2.5 bottom-3.5 flex size-11 cursor-pointer items-center justify-center rounded-full focus-visible:ring-2 focus-visible:inset-ring-2 focus-visible:ring-black focus-visible:inset-ring-white"
            title={label}
            type="button"
            onClick={onClick}
            // A press that slips to the side is still a press, not a drag to another banner.
            onMouseDown={(event) => event.stopPropagation()}
        >
            {/* The light outline keeps the circle visible on a dark image and disappears on a light one. */}
            <span className="flex size-8 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/50 transition-colors group-hover/rotation:bg-black/65 group-focus-visible/rotation:bg-transparent group-focus-visible/rotation:ring-0 motion-reduce:transition-none">
                <Icon aria-hidden="true" className="pointer-events-none size-4.5" />
            </span>
        </button>
    );
};

import { CurrentLocationIcon } from 'components/Basic/Icon/CurrentLocationIcon';
import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { Button } from 'components/Forms/Button/Button';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type UserLocationButtonProps = {
    isLocating: boolean;
    isPressed: boolean;
    onClick: () => void;
};

/** Expects a parent with the `@container` class, a narrow one leaves only the icon to give the room to the field next to it */
export const UserLocationButton: FC<UserLocationButtonProps> = ({ isLocating, isPressed, onClick }) => {
    const { t } = useTranslation();
    const ButtonIcon = isLocating ? SpinnerIcon : CurrentLocationIcon;

    return (
        <Button
            aria-busy={isLocating}
            aria-disabled={isLocating}
            aria-pressed={isPressed}
            className={twMergeCustom(
                'size-12 shrink-0 px-0 @min-[420px]:w-auto @min-[420px]:px-4',
                isPressed && 'bg-button-secondary-bg-active hover:bg-button-secondary-bg-active',
            )}
            hasDisabledCursor={isLocating}
            size="large"
            title={t('Use my location')}
            variant="secondary"
            // the button keeps its focus while locating, so it is not disabled natively
            onClick={isLocating ? undefined : onClick}
        >
            <ButtonIcon aria-hidden="true" className="size-5 shrink-0" />
            <span className="sr-only @min-[420px]:not-sr-only">{t('Use my location')}</span>
        </Button>
    );
};

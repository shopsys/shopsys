import { CurrentLocationIcon } from 'components/Basic/Icon/CurrentLocationIcon';
import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { Button } from 'components/Forms/Button/Button';
import type { MouseEventHandler } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type UserLocationButtonProps = {
    isLocating: boolean;
    onClick: MouseEventHandler<HTMLButtonElement>;
};

/** Expects a parent with the `@container` class, a narrow one leaves only the icon to give the room to the field next to it */
export const UserLocationButton: FC<UserLocationButtonProps> = ({ isLocating, onClick }) => {
    const { t } = useTranslation();
    const ButtonIcon = isLocating ? SpinnerIcon : CurrentLocationIcon;

    return (
        <Button
            aria-busy={isLocating}
            className="size-12 shrink-0 px-0 @min-[420px]:w-auto @min-[420px]:px-4"
            size="large"
            title={t('Use my location')}
            variant="secondary"
            onClick={onClick}
        >
            <ButtonIcon aria-hidden="true" className="size-5 shrink-0" />
            <span className="sr-only @min-[420px]:not-sr-only">{t('Use my location')}</span>
        </Button>
    );
};

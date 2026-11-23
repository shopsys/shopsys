import { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type BannersDotProps = {
    index: number;
    isActive: boolean;
    sliderItem: TypeSliderItemFragment;
    moveToSlide: (slideToMoveTo: number, focusBanner: boolean) => void;
};

export const BannersDot: FC<BannersDotProps> = ({ index, isActive, sliderItem, moveToSlide }) => {
    const { t } = useTranslation();

    return (
        <button
            type="button"
            aria-current={isActive || undefined}
            aria-label={t('Go to slide {{ slideName }}', { slideName: sliderItem.name })}
            className={twJoin(
                'relative flex size-11 cursor-pointer items-center justify-center rounded-detail font-medium text-sm hover:text-text-accent focus-visible:outline-2 focus-visible:outline-text-accent lg:h-auto lg:min-h-11 lg:w-auto lg:max-w-64 lg:px-2 lg:py-2',
                isActive && 'text-text-accent',
            )}
            onClick={(event) => moveToSlide(index, event.detail === 0)}
        >
            <span className="wrap-anywhere hidden lg:line-clamp-2">{sliderItem.name}</span>
            <span
                aria-hidden="true"
                className={twJoin(
                    'h-2 rounded-full transition-[width] motion-reduce:transition-none lg:absolute lg:bottom-0 lg:h-0.5',
                    isActive ? 'w-6 bg-text-accent' : 'w-2 bg-icon-less lg:hidden',
                )}
            />
        </button>
    );
};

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
                'rounded-detail hover:text-text-accent focus-visible:outline-text-accent relative flex size-11 cursor-pointer items-center justify-center text-sm font-medium focus-visible:outline-2 lg:h-auto lg:min-h-11 lg:w-auto lg:max-w-64 lg:px-2 lg:py-2',
                isActive && 'text-text-accent',
            )}
            onClick={(event) => moveToSlide(index, event.detail === 0)}
        >
            <span className="hidden wrap-anywhere lg:line-clamp-2">{sliderItem.name}</span>
            <span
                aria-hidden="true"
                className={twJoin(
                    'h-2 rounded-full transition-[width] motion-reduce:transition-none lg:absolute lg:bottom-0 lg:h-0.5',
                    isActive ? 'bg-text-accent w-6' : 'bg-icon-less w-2 lg:hidden',
                )}
            />
        </button>
    );
};

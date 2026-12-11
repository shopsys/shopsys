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
                // a dot below lg, from lg a tab with the name of the slide like the other tabs, underlined by the TabIndicator of its row
                'relative flex size-11 cursor-pointer items-center justify-center rounded-detail font-semibold text-md transition-colors lg:h-auto lg:min-h-11 lg:w-auto lg:max-w-64 lg:px-1 lg:py-2',
                // the hover line of the tabs (getSortingTabClassName), where the TabIndicator would move
                'lg:after:absolute lg:after:inset-x-1 lg:after:bottom-0 lg:after:h-0.75 lg:after:rounded-full lg:after:transition-colors lg:hover:after:bg-border-less',
                isActive ? 'text-text-default' : 'text-text-less hover:text-text-default',
            )}
            onClick={(event) => moveToSlide(index, event.detail === 0)}
        >
            <span className="wrap-anywhere hidden lg:line-clamp-2">{sliderItem.name}</span>
            <span
                aria-hidden="true"
                className={twJoin(
                    'h-2 rounded-full transition-[width,background-color] motion-reduce:transition-none lg:hidden',
                    isActive ? 'w-6 bg-link-default' : 'w-2 bg-icon-less',
                )}
            />
        </button>
    );
};

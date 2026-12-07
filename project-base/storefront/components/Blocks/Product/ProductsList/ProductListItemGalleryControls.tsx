import { MediaCarouselNavigationButton } from 'components/Basic/MediaCarousel/MediaCarouselNavigationButton';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type ProductListItemGalleryControlsProps = {
    imageHeight: number;
    onNext: () => void;
    onPrepareGallery: () => void;
    onPrevious: () => void;
};

export const ProductListItemGalleryControls: FC<ProductListItemGalleryControlsProps> = ({
    imageHeight,
    onNext,
    onPrepareGallery,
    onPrevious,
}) => {
    const { t } = useTranslation();

    return (
        // shares the grid cell of the product image and is as high as the image, so the arrows sit on its middle
        // whatever is above the image
        <div
            className="pointer-events-none relative z-above col-start-1 row-start-1 -mx-2.5 vl:flex hidden items-center justify-between self-start opacity-0 transition-opacity duration-200 vl:group-focus-within:opacity-100 vl:group-hover:opacity-100 motion-reduce:transition-none"
            style={{ height: imageHeight }}
        >
            <MediaCarouselNavigationButton
                className="pointer-events-auto"
                direction="previous"
                size="xsmall"
                title={t('Previous')}
                onClick={onPrevious}
                onFocus={onPrepareGallery}
            />
            <MediaCarouselNavigationButton
                className="pointer-events-auto"
                direction="next"
                size="xsmall"
                title={t('Next')}
                onClick={onNext}
                onFocus={onPrepareGallery}
            />
        </div>
    );
};

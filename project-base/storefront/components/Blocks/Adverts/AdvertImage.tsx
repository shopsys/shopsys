import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { TypeAdvertsFragment_AdvertImage } from 'graphql/requests/adverts/fragments/AdvertsFragment.generated';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';
import { onGtmPromotionClickEventHandler } from 'gtm/handlers/onGtmPromotionClickEventHandler';
import { GtmPromotionType } from 'gtm/types/events';
import { getImageProps, type ImageLoader } from 'next/image';
import { twJoin } from 'tailwind-merge';
import { getImageAlt } from 'utils/imageAltText';
import { useMediaMin } from 'utils/ui/useMediaMin';

type ImageComponentProps = {
    mainImage: TypeImageFragment | null;
    mainImageMobile: TypeImageFragment | null;
    altBackup: string;
    positionName: TypeAdvertsFragment_AdvertImage['positionName'];
};

type AdvertImageProps = {
    advert: TypeAdvertsFragment_AdvertImage;
    promotion?: GtmPromotionType;
};

const advertImageLoader: ImageLoader = ({ src, width }) => `${src}?width=${width || '0'}`;

const ImageComponent = ({ mainImage, mainImageMobile, altBackup, positionName }: ImageComponentProps) => {
    const isDesktop = useMediaMin('lg');
    const isFooterAdvert = positionName === 'footer';
    const isHeaderAdvert = positionName === 'header';
    const isProductListAdvert = positionName === 'productListSecondRow';
    const mobileImageClassName = isFooterAdvert || isProductListAdvert ? 'aspect-[770/220]' : 'aspect-[770/300]';
    const desktopImageClassName = isFooterAdvert
        ? 'lg:aspect-[1520/282] lg:max-w-[1520px]'
        : isHeaderAdvert
          ? 'lg:aspect-[1520/400] lg:max-w-[1520px]'
          : isProductListAdvert
            ? 'lg:aspect-[1360/300] lg:max-w-[1360px]'
            : 'lg:aspect-[1280/400] lg:max-w-[1280px]';
    const desktopImageSizes = isFooterAdvert
        ? '(min-width: 1560px) 1520px, calc(100vw - 40px)'
        : isHeaderAdvert
          ? '(min-width: 1560px) 1520px, calc(100vw - 40px)'
          : isProductListAdvert
            ? '(min-width: 1440px) 1360px, 100vw'
            : '(min-width: 1320px) 1280px, 100vw';
    const desktopImageSrcSet = mainImage
        ? getImageProps({
              fill: true,
              alt: '',
              loader: advertImageLoader,
              sizes: desktopImageSizes,
              src: mainImage.url,
          }).props.srcSet
        : undefined;
    const fallbackImage = mainImageMobile ?? mainImage;
    const displayedImage = isDesktop === false ? fallbackImage : (mainImage ?? fallbackImage);
    const imageAlt = getImageAlt(displayedImage?.name, altBackup);

    return (
        <div
            className={twJoin(
                "rounded-surface after:z-above after:rounded-surface group-focus-visible:after:outline-focus-ring relative mx-auto w-full max-w-192.5 overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:content-[''] group-focus-visible:after:outline-2 group-focus-visible:after:-outline-offset-2",
                mobileImageClassName,
                desktopImageClassName,
            )}
        >
            <picture className="relative block size-full">
                {desktopImageSrcSet && (
                    <source media="(min-width: 769px)" sizes={desktopImageSizes} srcSet={desktopImageSrcSet} />
                )}
                <Image
                    fill
                    alt={imageAlt}
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-101"
                    sizes="(max-width: 768px) 100vw, 770px"
                    src={fallbackImage?.url}
                />
            </picture>
        </div>
    );
};

export const AdvertImage: FC<AdvertImageProps> = ({
    advert: { mainImage, mainImageMobile, name, link, positionName },
    promotion,
}) => {
    if (!link) {
        return (
            <ImageComponent
                altBackup={name}
                mainImage={mainImage}
                mainImageMobile={mainImageMobile}
                positionName={positionName}
            />
        );
    }

    return (
        <ExtendedNextLink
            className="group block focus-visible:outline-hidden"
            data-focus-color="preserve"
            href={link}
            onClickCapture={() => promotion && onGtmPromotionClickEventHandler(promotion, link)}
            target="_blank"
        >
            <ImageComponent
                altBackup={name}
                mainImage={mainImage}
                mainImageMobile={mainImageMobile}
                positionName={positionName}
            />
        </ExtendedNextLink>
    );
};

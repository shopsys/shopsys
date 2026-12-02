import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import type { CSSProperties } from 'react';
import { twJoin } from 'tailwind-merge';
import { getRGBColorString, getYIQContrastTextColor, needsBannerTextBackdrop } from 'utils/colors/colors';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';
import { BannerImage } from './BannerImage';

type BannerProps = {
    banner: TypeSliderItemFragment;
    isFirst: boolean;
};

export const Banner: FC<BannerProps> = ({ banner, isFirst }) => {
    const { t } = useTranslation();

    const textColor = getYIQContrastTextColor(banner.rgbBackgroundColor);

    const lightText = textColor === 'text-text-inverted';
    const needsBackdrop = needsBannerTextBackdrop(banner.rgbBackgroundColor, banner.opacity, lightText);

    return (
        <div
            className="isolate grid min-w-0 grid-cols-1"
            style={
                {
                    '--banner-color': getRGBColorString(banner.rgbBackgroundColor, banner.opacity),
                } as CSSProperties
            }
        >
            <BannerImage
                desktopAlt={getImageAlt(banner.webMainImage.name, banner.name)}
                desktopSrc={banner.webMainImage.url}
                isFirst={isFirst}
                mobileAlt={getImageAlt(banner.mobileMainImage.name, banner.name)}
                mobileSrc={banner.mobileMainImage.url}
            />

            {(banner.description || banner.buttonText) && (
                <div className="relative col-start-1 row-start-1 flex flex-col justify-end bg-linear-to-t from-(--banner-color) via-(--banner-color) via-[calc(100%-var(--banner-image-space))] to-transparent pt-(--banner-image-space) [--banner-image-space:clamp(7rem,21svh,10rem)] lg:justify-center lg:bg-linear-to-l lg:via-40% lg:to-70% lg:py-12 lg:pr-[5%] lg:pl-[60%]">
                    <div className="mx-5 mb-4 flex min-w-0 flex-col items-start gap-2 lg:m-0 lg:gap-3">
                        <div
                            className={twJoin(
                                'max-w-full',
                                needsBackdrop && 'rounded-lg px-4 py-3',
                                textColor,
                                needsBackdrop && (lightText ? 'bg-black/65' : 'bg-white/85'),
                            )}
                        >
                            <span className="wrap-anywhere line-clamp-5 select-text font-bold text-3xl vl:text-5xl leading-tight tracking-tight lg:text-4xl">
                                {banner.name}
                            </span>
                            {banner.description && (
                                <p className="wrap-anywhere mt-2 line-clamp-10 max-w-prose select-text text-inherit leading-relaxed">
                                    {banner.description}
                                </p>
                            )}
                        </div>
                        <span className="inline-flex max-w-full items-center gap-3 rounded-full bg-white px-5 py-2.5 font-semibold text-base-black shadow-sm group-hover:underline group-focus-visible:underline">
                            <span className="wrap-anywhere min-w-0 select-text">
                                {banner.buttonText || t('Show more')}
                            </span>
                            <ArrowIcon aria-hidden="true" className="size-5 shrink-0 -rotate-90" />
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

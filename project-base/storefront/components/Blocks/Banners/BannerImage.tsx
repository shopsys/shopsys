import Head from 'next/head';
import { getImageProps } from 'next/image';
import { DragEvent } from 'react';
import { useMediaMin } from 'utils/ui/useMediaMin';

type BannerImageProps = {
    mobileSrc: string;
    desktopSrc: string;
    mobileAlt: string;
    desktopAlt: string;
    isFirst: boolean;
    /** The name of the banner is already in the text over the image */
    isDecorative: boolean;
};

export const BannerImage: FC<BannerImageProps> = ({
    mobileSrc,
    desktopSrc,
    mobileAlt,
    desktopAlt,
    isFirst,
    isDecorative,
}) => {
    const isDesktop = useMediaMin('lg');
    const commonImageProps = {
        fill: true,
        priority: isFirst,
        onDragStart: (e: DragEvent<HTMLImageElement>) => e.preventDefault(),
        loader: ({ src }: { src: string }) => `${src}`,
        unoptimized: true,
    };

    const {
        props: { src: desktopImageSrc },
    } = getImageProps({
        ...commonImageProps,
        alt: desktopAlt,
        src: desktopSrc,
    });

    const {
        props: { src: mobileImageSrc, ...mobileImageProps },
    } = getImageProps({
        ...commonImageProps,
        alt: mobileAlt,
        src: mobileSrc,
    });

    return (
        <>
            {isFirst && (
                <Head>
                    <link
                        key="carousel_preload_desktop"
                        as="image"
                        fetchPriority="high"
                        href={`${desktopImageSrc}?width=1400`}
                        media="(min-width: 769px)"
                        rel="preload"
                    />
                    <link
                        key="carousel_preload_mobile"
                        as="image"
                        fetchPriority="high"
                        href={`${mobileImageSrc}?width=480`}
                        media="(max-width: 768px)"
                        rel="preload"
                    />
                </Head>
            )}
            <div
                aria-hidden={isDecorative}
                className="vl:min-h-106.25 relative col-start-1 row-start-1 min-h-62.5 w-full overflow-hidden md:min-h-86.25"
            >
                <picture>
                    <source media="(min-width: 769px)" srcSet={`${desktopImageSrc}?width=1400`} />
                    <source media="(max-width: 768px)" srcSet={`${mobileImageSrc}?width=480`} />
                    <img
                        {...mobileImageProps}
                        alt={isDesktop === false ? mobileAlt : desktopAlt}
                        className="vl:motion-safe:transition-transform vl:motion-safe:duration-300 vl:motion-safe:ease-out vl:motion-safe:group-hover:scale-105 h-full w-full object-cover"
                        decoding={isFirst ? 'auto' : 'async'}
                        fetchPriority={isFirst ? 'high' : undefined}
                        loading={isFirst ? 'eager' : 'lazy'}
                        src={`${mobileImageSrc}?width=480`}
                    />
                </picture>
            </div>
        </>
    );
};

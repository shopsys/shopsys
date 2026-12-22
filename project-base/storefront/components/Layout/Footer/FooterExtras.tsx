import { Image } from 'components/Basic/Image/Image';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { FooterContainer } from 'components/Layout/Footer/FooterContainer';
import { TIDs } from 'cypress/tids';
import { useTransportsImage } from 'graphql/requests/transports/queries/TransportsImage.generated';
import { getImageAlt } from 'utils/imageAltText';
import { FooterSocialLinks } from './FooterSocialLinks';

export const FooterExtras = () => {
    const [{ data: transportsImages, fetching: areTransportsImagesFetching }] = useTransportsImage();

    const transportsWithImages = transportsImages?.transports.filter((transport) => transport.mainImage) || [];
    const shouldShowTransportsImagesSkeleton = areTransportsImagesFetching && transportsWithImages.length === 0;

    return (
        <FooterContainer>
            <div className="flex flex-col items-center justify-between gap-5 lg:flex-row">
                {shouldShowTransportsImagesSkeleton ? (
                    <Skeleton className="h-16 w-64 rounded-lg" />
                ) : (
                    transportsWithImages.length > 0 && (
                        <div
                            className="flex flex-wrap items-center justify-center gap-4 lg:flex-nowrap"
                            data-tid={TIDs.footer_payment_images}
                        >
                            {transportsWithImages.map((transport, index) => (
                                <Tooltip key={transport.mainImage?.name || index} label={transport.name}>
                                    <div className="bg-footer-logo flex items-center rounded-sm">
                                        <Image
                                            alt={getImageAlt(transport.mainImage?.name, transport.name)}
                                            className="h-8 w-16 object-contain object-center"
                                            height={32}
                                            src={transport.mainImage?.url}
                                            width={64}
                                        />
                                    </div>
                                </Tooltip>
                            ))}
                        </div>
                    )
                )}

                <FooterSocialLinks />
            </div>
        </FooterContainer>
    );
};

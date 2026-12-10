import { Image } from 'components/Basic/Image/Image';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { TIDs } from 'cypress/tids';
import { useTransportsImage } from 'graphql/requests/transports/queries/TransportsImage.generated';
import { getImageAlt } from 'utils/imageAltText';
import { FooterSocialLinks } from './FooterSocialLinks';
import { FOOTER_CARRIERS_CLASS_NAME, FOOTER_EXTRAS_CLASS_NAME } from './footerUtils';

/**
 * The row under the columns: the logos of the carriers on the left, the social networks on the right.
 */
export const FooterExtras: FC = () => (
    <div className={FOOTER_EXTRAS_CLASS_NAME}>
        <FooterCarriers />
        <FooterSocialLinks className="lg:ml-auto" />
    </div>
);

const FooterCarriers: FC = () => {
    const [{ data: transportsImages, fetching: areTransportsImagesFetching }] = useTransportsImage();

    const transportsWithImages = transportsImages?.transports.filter((transport) => transport.mainImage) || [];
    const shouldShowTransportsImagesSkeleton = areTransportsImagesFetching && transportsWithImages.length === 0;

    if (shouldShowTransportsImagesSkeleton) {
        return <FooterCarriersSkeleton />;
    }

    if (transportsWithImages.length === 0) {
        return null;
    }

    return (
        <div className={FOOTER_CARRIERS_CLASS_NAME} data-tid={TIDs.footer_payment_images}>
            {transportsWithImages.map((transport, index) => (
                <Tooltip key={transport.mainImage?.name || index} label={transport.name}>
                    <div className="flex h-9 min-w-20 items-center justify-center rounded-detail bg-footer-logo px-3">
                        <Image
                            alt={getImageAlt(transport.mainImage?.name, transport.name)}
                            className="h-6 w-14 object-contain object-center"
                            height={24}
                            src={transport.mainImage?.url}
                            width={56}
                        />
                    </div>
                </Tooltip>
            ))}
        </div>
    );
};

// on a narrow phone the tiles of the demo carriers wrap into two rows
export const FooterCarriersSkeleton: FC = () => <Skeleton className="h-20 w-full max-w-108 sm:h-9" />;

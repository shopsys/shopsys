import { Image } from 'components/Basic/Image/Image';
import { Webline } from 'components/Layout/Webline/Webline';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';

type BlogCategoryHeaderProps = {
    heading: string | null | undefined;
    description: string | null;
    image: TypeImageFragment | null;
    imageAlt: string;
};

export const BlogCategoryHeader: FC<BlogCategoryHeaderProps> = ({ heading, description, image, imageAlt }) => {
    return (
        <Webline>
            <div className="relative overflow-hidden rounded-card bg-blog-background after:absolute after:inset-0 after:block after:bg-blog-background/75 after:content-['']">
                {image && (
                    <Image
                        fill
                        alt={imageAlt}
                        className="object-cover mix-blend-luminosity"
                        sizes="100vw"
                        src={image.url}
                    />
                )}
                <Webline className="relative z-above px-10 py-14">
                    <h1 className="mb-3 text-text-inverted">{heading}</h1>
                    {description && (
                        <p
                            className="text-text-inverted **:text-text-inverted **:hover:text-text-inverted"
                            dangerouslySetInnerHTML={{ __html: description }}
                        />
                    )}
                </Webline>
            </div>
        </Webline>
    );
};

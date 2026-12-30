import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import Head from 'next/head';
import { getStringWithoutTrailingSlash } from 'utils/parsing/stringWIthoutSlash';
import { getHomepageUrl } from 'utils/seo/getHomepageUrl';
import { serializeJsonForScriptTag } from 'utils/serialization/serializeJsonForScriptTag';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

export const SearchMetadata: FC = () => {
    const { url } = useDomainConfig();
    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);

    return (
        <Head>
            <script
                key="search-metadata"
                id="search-metadata"
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: serializeJsonForScriptTag({
                        '@context': 'https://schema.org',
                        '@type': 'WebSite',
                        url: getHomepageUrl(url),
                        potentialAction: {
                            '@type': 'SearchAction',
                            target: {
                                '@type': 'EntryPoint',
                                urlTemplate: `${getStringWithoutTrailingSlash(url)}${searchUrl}?q={q}`,
                            },
                            'query-input': 'required name=q',
                        },
                    }),
                }}
            />
        </Head>
    );
};

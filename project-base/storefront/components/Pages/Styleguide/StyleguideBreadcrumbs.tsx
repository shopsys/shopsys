import { Breadcrumbs } from 'components/Layout/Breadcrumbs/Breadcrumbs';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { StyleguidePreview, StyleguideRules } from './StyleguideElements';

const BREADCRUMBS: TypeBreadcrumbFragment[] = [
    { __typename: 'Link', name: 'Electronics', slug: '/electronics' },
    { __typename: 'Link', name: 'TV, audio', slug: '/tv-audio' },
    { __typename: 'Link', name: 'Televisions', slug: '/televisions' },
];

export const StyleguideBreadcrumbs: FC = () => (
    <>
        {/* Breadcrumbs bring their own Webline with the page padding and the 16px space under them */}
        <StyleguidePreview className="px-0 vl:px-1 pb-1 vl:pb-2">
            <Breadcrumbs breadcrumbs={BREADCRUMBS} />
        </StyleguidePreview>

        <StyleguideRules
            rules={[
                'The trail starts at the home page and ends with the current page, which is plain text, not a link.',
                'The links are navigation links in the accent tone: underlined only on hover.',
                'Below lg only the link to the parent page stays, with an arrow back in front of it.',
            ]}
        />
    </>
);

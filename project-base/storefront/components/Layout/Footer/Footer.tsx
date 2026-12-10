import { IS_FOOTER_NEWSLETTER_ENABLED } from 'config/constants';
import { Theme } from 'config/theme';
import { FooterArticle } from 'types/footerArticle';
import { FooterContainer } from './FooterContainer';
import { FooterCopyright } from './FooterCopyright';
import { FooterExtras } from './FooterExtras';
import { FooterHelp } from './FooterHelp';
import { FooterMenu } from './FooterMenu';
import { FooterNewsletter } from './FooterNewsletter';
import { FOOTER_GRID_CLASS_NAME } from './footerUtils';

export type FooterProps = (
    | {
          simpleFooter: true;
          footerArticles?: never;
      }
    | {
          simpleFooter?: never;
          footerArticles?: FooterArticle[];
      }
) & {
    // the styleguide previews the footer in both themes; the site uses the configured one
    theme?: Theme;
};

export const Footer: FC<FooterProps> = ({ simpleFooter, footerArticles, theme }) => {
    if (simpleFooter) {
        return (
            <FooterContainer paddingClassName="">
                <FooterCopyright theme={theme} />
            </FooterContainer>
        );
    }

    return (
        <>
            {IS_FOOTER_NEWSLETTER_ENABLED && <FooterNewsletter />}

            <FooterContainer paddingClassName="pt-10 lg:pt-12">
                <div className={FOOTER_GRID_CLASS_NAME}>
                    <FooterHelp />

                    {!!footerArticles?.length && <FooterMenu footerArticles={footerArticles} />}
                </div>

                <FooterExtras />

                <FooterCopyright className="border-footer-border border-t" theme={theme} />
            </FooterContainer>
        </>
    );
};

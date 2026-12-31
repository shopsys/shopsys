import { Webline } from 'components/Layout/Webline/Webline';
import { Theme } from 'config/theme';
import { FooterArticle } from 'types/footerArticle';
import { FooterCarriers } from './FooterCarriers';
import { FooterCopyright } from './FooterCopyright';
import { FooterLayout } from './FooterLayout';
import { FooterMenu } from './FooterMenu';
import { FooterSocialLinks } from './FooterSocialLinks';
import { FooterNewsletterForm } from './NewsletterForm/FooterNewsletterForm';

type FooterProps = (
    | {
          simpleFooter: true;
          footerArticles?: never;
      }
    | {
          simpleFooter?: never;
          footerArticles?: FooterArticle[];
      }
) & {
    // the styleguide shows both themes, like with the logo of the header; the site uses the configured one
    theme?: Theme;
};

export const Footer: FC<FooterProps> = ({ simpleFooter, footerArticles, theme }) => {
    if (simpleFooter) {
        return (
            <div className="border-footer-border-top border-t">
                <Webline>
                    <FooterCopyright theme={theme} />
                </Webline>
            </div>
        );
    }

    return (
        <FooterLayout
            carriers={<FooterCarriers />}
            menu={!!footerArticles?.length && <FooterMenu footerArticles={footerArticles} />}
            newsletterForm={<FooterNewsletterForm />}
            socialLinks={<FooterSocialLinks />}
            theme={theme}
        />
    );
};

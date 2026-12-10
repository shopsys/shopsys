import { FooterMenuItem } from 'components/Layout/Footer/FooterMenuItem';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { FOOTER_NAVIGATION_CLASS_NAME } from './footerUtils';

type FooterMenuProps = {
    footerArticles: FooterArticle[];
};

export const FooterMenu: FC<FooterMenuProps> = ({ footerArticles }) => {
    const { t } = useTranslation();

    return (
        <nav aria-label={t('Footer navigation', { ns: 'accessibility' })} className={FOOTER_NAVIGATION_CLASS_NAME}>
            {footerArticles.map((item) => (
                <FooterMenuItem key={item.key} items={item.items} title={item.title} />
            ))}
        </nav>
    );
};

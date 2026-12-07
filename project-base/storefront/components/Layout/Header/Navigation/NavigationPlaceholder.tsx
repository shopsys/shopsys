import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { NavigationItemContent } from 'components/Layout/Header/Navigation/NavigationItemContent';
import { DEFAULT_SKELETON_TYPE } from 'config/constants';
import { getPageTypeKey } from 'utils/page/getPageTypeKey';
import { twMergeCustom } from 'utils/twMerge';
import type { NavigationProps } from './Navigation';
import { isNavigationItemLink, isNavigationItemWithCategories } from './navigationUtils';

const SKELETON_COUNT = 5;

type NavigationPlaceholderProps = {
    navigation?: NavigationProps['navigation'];
    id?: string;
};

export const NavigationPlaceholder: FC<NavigationPlaceholderProps> = ({ navigation, id = 'main-navigation' }) => {
    return (
        <nav
            aria-hidden={navigation?.length ? undefined : true}
            className="focus-visible:outline-hidden"
            id={id}
            tabIndex={-1}
        >
            <ul className="vl:flex relative hidden w-full overflow-hidden mask-[linear-gradient(to_right,black_calc(100%-32px),transparent_100%)]">
                {navigation?.length
                    ? navigation.map((navigationItem, index) => {
                          const link = navigationItem.link;
                          const isLink = isNavigationItemLink(navigationItem);
                          const isDropdownTrigger = isNavigationItemWithCategories(navigationItem);
                          const isExternalLink =
                              link !== null && (link.startsWith('http://') || link.startsWith('https://'));
                          const navigationItemClassName = twMergeCustom(
                              getLinkClassName({ variant: 'navigation' }),
                              'text-header-foreground vl:text-base hover:text-header-hovered active:text-header-hovered disabled:text-link-inverted-disabled group-hover:text-header-hovered relative m-0 flex items-center border-0 bg-transparent p-5 text-sm font-semibold whitespace-nowrap group-first-of-type:pl-0 group-last-of-type:pr-0',
                              // The main menu signals hover by color only, without an underline.
                              'group-hover:no-underline hover:no-underline',
                          );
                          const content = (
                              <NavigationItemContent
                                  isDropdownTrigger={isDropdownTrigger}
                                  isMenuOpened={false}
                                  name={navigationItem.name}
                              />
                          );

                          return (
                              <li key={index} className="group">
                                  {isLink && link !== null ? (
                                      <ExtendedNextLink
                                          className={navigationItemClassName}
                                          href={link}
                                          rel={isExternalLink ? 'nofollow noreferrer noopener' : undefined}
                                          skeletonType={
                                              getPageTypeKey(navigationItem.routeName) || DEFAULT_SKELETON_TYPE
                                          }
                                          target={isExternalLink ? '_blank' : undefined}
                                      >
                                          {content}
                                      </ExtendedNextLink>
                                  ) : (
                                      <button className={navigationItemClassName} type="button">
                                          {content}
                                      </button>
                                  )}
                              </li>
                          );
                      })
                    : [...Array(SKELETON_COUNT)].map((_, index) => (
                          <li key={index} className="relative m-0 flex items-center p-5 first:pl-0">
                              <Skeleton className="bg-skeleton-default h-6 w-28" />
                          </li>
                      ))}
            </ul>
        </nav>
    );
};

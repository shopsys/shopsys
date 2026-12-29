<?php

declare(strict_types=1);

namespace Tests\App\Smoke\Http;

use App\DataFixtures\Demo\OrderDataFixture;
use App\DataFixtures\Demo\OrderStatusDataFixture;
use App\DataFixtures\Demo\ProductReviewDataFixture;
use App\DataFixtures\Demo\ReadyCategorySeoDataFixture;
use App\DataFixtures\Demo\UnitDataFixture;
use App\DataFixtures\Demo\VatDataFixture;
use App\Model\Administrator\Administrator;
use App\Model\Order\Order;
use App\Model\Order\Status\OrderStatus;
use Shopsys\FrameworkBundle\Component\Cron\DeleteOldCronModuleRunsCronModule;
use Shopsys\FrameworkBundle\Component\DataFixture\PersistentReferenceFacade;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\Security\RouteCsrfProtector;
use Shopsys\FrameworkBundle\Model\CategorySeo\ReadyCategorySeoMix;
use Shopsys\FrameworkBundle\Model\Pricing\Vat\Vat;
use Shopsys\FrameworkBundle\Model\Product\Unit\Unit;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReview;
use Shopsys\HttpSmokeTesting\Auth\BasicHttpAuth;
use Shopsys\HttpSmokeTesting\Auth\NoAuth;
use Shopsys\HttpSmokeTesting\RequestDataSet;
use Shopsys\HttpSmokeTesting\RouteConfig;
use Shopsys\HttpSmokeTesting\RouteConfigCustomizer;
use Shopsys\HttpSmokeTesting\RouteInfo;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Symfony\Component\DependencyInjection\ContainerInterface;

class RouteConfigCustomization
{
    protected const DEFAULT_ID_VALUE = 1;
    protected const array SUPERADMIN_MCP_REDIRECTING_ACTION_ROUTE_NAMES = [
        'admin_superadmin_mcp_token_revoke',
    ];

    protected const array SUPERADMIN_MCP_CHANGE_REQUEST_ACTION_ROUTE_NAMES = [
        McpRouteName::ADMIN_MCP_CHANGE_REQUEST_APPROVE,
        McpRouteName::ADMIN_MCP_CHANGE_REQUEST_REFRESH,
        McpRouteName::ADMIN_MCP_CHANGE_REQUEST_DISCARD,
    ];

    private ContainerInterface $container;

    public function __construct(ContainerInterface $container)
    {
        $this->container = $container->get('test.service_container');
    }

    public function customizeRouteConfigs(RouteConfigCustomizer $routeConfigCustomizer): void
    {
        $this->filterRoutesForTesting($routeConfigCustomizer);
        $this->configureGeneralRules($routeConfigCustomizer);
        $this->configureAdminRoutes($routeConfigCustomizer);
        $this->configureFrontendRoutes($routeConfigCustomizer);
    }

    private function filterRoutesForTesting(RouteConfigCustomizer $routeConfigCustomizer): void
    {
        $routeConfigCustomizer
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                if (!$info->isHttpMethodAllowed('GET')) {
                    $config->skipRoute('Only routes supporting GET method are tested.');
                }
            })
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                $adminUrl = $this->container->getParameter('admin_url');

                if (preg_match('~^(/' . $adminUrl . ')?/_~', $info->getRoutePath())) {
                    $config->skipRoute('Internal routes (prefixed with "/_") are not tested.');
                }
            })
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                if ($info->getRouteCondition() === 'request.isXmlHttpRequest()') {
                    $config->skipRoute('AJAX-only routes are not tested.');
                }
            })
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                if (!preg_match('~^(admin|front)_~', $info->getRouteName())) {
                    $config->skipRoute('Only routes for front-end and administration are tested.');
                }
            })
            ->customizeByRouteName('admin_login_check', function (RouteConfig $config): void {
                $config->skipRoute(
                    'Used by firewall to catch login requests. '
                    . 'See http://symfony.com/doc/current/reference/configuration/security.html#check-path',
                );
            })
            ->customizeByRouteName('admin_domain_selectdomain', function (RouteConfig $config): void {
                $config->skipRoute('Used only for internal setting of selected domain by tab control in admin.');
            })
            ->customizeByRouteName('admin_domainfilter_selectdomain', function (RouteConfig $config): void {
                $config->skipRoute('Used only for internal setting of selected domain by tab control in admin.');
            })
            ->customizeByRouteName('admin_orderstatusfilter_selectorderstatus', function (RouteConfig $config): void {
                $config->skipRoute('Used only for internal setting of selected order status by quick filter in admin.');
            })
            ->customizeByRouteName('admin_feed_generate', function (RouteConfig $config): void {
                $config->skipRoute('Do not rewrite XML feed by test products.');
            })
            ->customizeByRouteName('admin_feed_schedule', function (RouteConfig $config): void {
                $config->skipRoute('Do not schedule XML feed by test.');
            })
            ->customizeByRouteName('admin_feed_scheduleall', function (RouteConfig $config): void {
                $config->skipRoute('Do not schedule XML feeds by test.');
            })
            ->customizeByRouteName('admin_logout', function (RouteConfig $config): void {
                $config->skipRoute('There is different security configuration in TEST environment.');
            })
            ->customizeByRouteName('admin_unit_delete', function (RouteConfig $config): void {
                $config->skipRoute('temporarily not tested until it will be optimized in US-1517.');
            })
            ->customizeByRouteName('admin_domain_list', function (RouteConfig $config): void {
                if ($this->isSingleDomain()) {
                    $config->skipRoute('Domain list in administration is not available when only 1 domain exists.');
                }
            })
            ->customizeByRouteName('admin_flag_delete', function (RouteConfig $config): void {
                $config->skipRoute('Deletion of flag from ShopSys is disabled.');
            })
            ->customizeByRouteName('admin_administrator_set-new-password', function (RouteConfig $config): void {
                $config->skipRoute('This route need valid hash for password reset.');
            });
    }

    private function configureGeneralRules(RouteConfigCustomizer $routeConfigCustomizer): void
    {
        $routeConfigCustomizer
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                foreach ($info->getRouteParameterNames() as $name) {
                    if ($info->isRouteParameterRequired($name) && preg_match('~^(id|.+Id)$~', $name)) {
                        $debugNote = 'Route requires ID parameter "%s". Using %d by default.';
                        $config->changeDefaultRequestDataSet(sprintf($debugNote, $name, self::DEFAULT_ID_VALUE))
                            ->setParameter($name, self::DEFAULT_ID_VALUE);
                    }
                }
            })
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                if (
                    preg_match('~(_delete$)|(_delete_all$)|(^admin_mail_deletetemplate$)|(^admin_stock_setdefault$)|(^admin_crud_store_set_default$)|(^admin_customer_send_reset_password$)|(^admin_administrator_send-reset-password$)|(^admin_.*_deleteconfirm$)|(^admin_customeruser_loginascustomeruser$)~', $info->getRouteName())
                    && !in_array($info->getRouteName(), self::SUPERADMIN_MCP_REDIRECTING_ACTION_ROUTE_NAMES, true)
                ) {
                    $debugNote = 'Add CSRF token for protected actions during test execution. '
                        . '(Routes are protected by RouteCsrfProtector.)';
                    $config->changeDefaultRequestDataSet($debugNote)
                        ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback());

                    if (preg_match('~(^admin_.*_deleteconfirm$)~', $info->getRouteName())) {
                        $config->changeDefaultRequestDataSet('Expect redirect by 200 for any delete confirm action.')
                            ->setExpectedStatusCode(200);
                    } else {
                        $config->changeDefaultRequestDataSet('Expect redirect by 302 for any delete action.')
                            ->setExpectedStatusCode(302);
                    }
                }
            });
    }

    private function configureAdminRoutes(RouteConfigCustomizer $routeConfigCustomizer): void
    {
        $routeConfigCustomizer
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                if (preg_match('~^admin_~', $info->getRouteName())) {
                    $config->changeDefaultRequestDataSet('Log as "admin" to administration.')
                        ->setAuth(new BasicHttpAuth('admin', 'admin123'));
                }
            })
            ->customize(function (RouteConfig $config, RouteInfo $info): void {
                if (
                    preg_match('~^admin_(superadmin_|translation_list$)~', $info->getRouteName())
                    && !in_array($info->getRouteName(), self::SUPERADMIN_MCP_REDIRECTING_ACTION_ROUTE_NAMES, true)
                ) {
                    $config->changeDefaultRequestDataSet('Only superadmin should be able to see this route.')
                        ->setExpectedStatusCode(308);

                    if (preg_match('~(_delete$)~', $info->getRouteName())) {
                        $config->changeDefaultRequestDataSet('Expect redirect by 302 for any delete action.')
                            ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                            ->setExpectedStatusCode(302);
                    } elseif (!in_array($info->getRouteName(), self::SUPERADMIN_MCP_CHANGE_REQUEST_ACTION_ROUTE_NAMES, true)) {
                        $config->addExtraRequestDataSet('Should be OK when logged in as "superadmin".')
                            ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                            ->setExpectedStatusCode(200);
                    }
                }
            })
            ->customizeByRouteName('admin_login', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Admin login should redirect by 302.')
                    ->setExpectedStatusCode(302);
                $config->addExtraRequestDataSet(
                    'Admin login should not redirect for users that are not logged in yet.',
                )
                    ->setAuth(new NoAuth())
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_administrator_promote-to-superadmin', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to promote to superadmin')
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin can promote to superadmin')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_default_schedulecron', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to schedule cron')
                    ->setParameter('serviceId', DeleteOldCronModuleRunsCronModule::class)
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin can schedule cron')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_default_cronenable', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to enable cron')
                    ->setParameter('serviceId', DeleteOldCronModuleRunsCronModule::class)
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin can enable cron')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_default_crondisable', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to disable cron')
                    ->setParameter('serviceId', DeleteOldCronModuleRunsCronModule::class)
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin can disable cron')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_administrator_edit', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to edit superadmin (with ID 1)')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin can edit superadmin')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
                $config->addExtraRequestDataSet('Editing normal administrator (with ID 2) should be OK.')
                    ->setParameter('id', 2)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_administrator_delete', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to delete superadmin (with ID 1)')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin can delete another superadmin')
                    ->setAuth(new BasicHttpAuth('supervisor', 'admin123'))
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_administrator_myaccount', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('My account redirects to edit page')
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_category_edit', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('It is forbidden to edit category with ID 1 as it is the root.')
                    ->setExpectedStatusCode(404);
                $config->addExtraRequestDataSet('Editing normal category should be OK.')
                    ->setParameter('id', 2)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_bestsellingproduct_detail', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Category with ID 1 is the root, use ID 2 instead.')
                    ->setParameter('domainId', 1)
                    ->setParameter('categoryId', 2);
            })
            ->customizeByRouteName('admin_order_edit_withdrawal_status', function (RouteConfig $config): void {
                $order = $this->getPersistentReference(OrderDataFixture::ORDER_WITH_GOPAY_PAYMENT_1, entityClassName: Order::class);
                $withdrawnStatus = $this->getPersistentReference(OrderStatusDataFixture::ORDER_STATUS_WITHDRAWN, entityClassName: OrderStatus::class);

                $config->changeDefaultRequestDataSet('Use valid order and withdrawn status from fixtures.')
                    ->setParameter('id', $order->getId())
                    ->setParameter('statusId', $withdrawnStatus->getId());
            })
            ->customizeByRouteName('admin_order_edit_changestatus', function (RouteConfig $config): void {
                $order = $this->getPersistentReference(OrderDataFixture::ORDER_WITH_GOPAY_PAYMENT_1, entityClassName: Order::class);
                $newStatus = $this->getPersistentReference(OrderStatusDataFixture::ORDER_STATUS_NEW, entityClassName: OrderStatus::class);

                $config->changeDefaultRequestDataSet('Use valid order and status from fixtures and add CSRF token.')
                    ->setParameter('id', $order->getId())
                    ->setParameter('statusId', $newStatus->getId())
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_order_edit_markaspaid', function (RouteConfig $config): void {
                $order = $this->getPersistentReference(OrderDataFixture::ORDER_WITH_GOPAY_PAYMENT_1, entityClassName: Order::class);

                $config->changeDefaultRequestDataSet('Use valid order from fixtures and add CSRF token.')
                    ->setParameter('id', $order->getId())
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_order_edit_resendtopacketery', function (RouteConfig $config): void {
                $order = $this->getPersistentReference(OrderDataFixture::ORDER_WITH_GOPAY_PAYMENT_1, entityClassName: Order::class);

                $config->changeDefaultRequestDataSet('Use valid order from fixtures and add CSRF token.')
                    ->setParameter('id', $order->getId())
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_crud_product_review_approve', function (RouteConfig $config): void {
                $review = $this->getPersistentReference(ProductReviewDataFixture::PRODUCT_REVIEW_PENDING_GUEST, domainId: 1, entityClassName: ProductReview::class);

                $config->changeDefaultRequestDataSet('Approving a review needs a CSRF token and redirects back to the list.')
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setParameter('id', $review->getId())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName(self::SUPERADMIN_MCP_CHANGE_REQUEST_ACTION_ROUTE_NAMES, function (RouteConfig $config): void {
                $config->addExtraRequestDataSet('Demo data contain no MCP change request, so the action redirects to the list as already resolved when logged in as "superadmin".')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_pricinggroup_delete', function (RouteConfig $config): void {
                $config->skipRoute('Deleting pricing group is not necessary.');
            })
            ->customizeByRouteName('admin_promocode_downloadmassgeneratebatch', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Demo data contain no mass generated promo code batch, so the download returns 404.')
                    ->setExpectedStatusCode(404);
            })
            ->customizeByRouteName('admin_media_download', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Download without a file path returns 404.')
                    ->setExpectedStatusCode(404);
            })
            ->customizeByRouteName('admin_product_edit', function (RouteConfig $config): void {
                $config->addExtraRequestDataSet('Edit product that is a main variant (ID 82).')
                    ->setParameter('id', 82);
                $config->addExtraRequestDataSet('Edit product that is a variant (ID 75).')
                    ->setParameter('id', 75);
            })
            ->customizeByRouteName('admin_unit_delete', function (RouteConfig $config): void {
                $unit = $this->getPersistentReference(UnitDataFixture::UNIT_PIECES, entityClassName: Unit::class);
                $newUnit = $this->getPersistentReference(UnitDataFixture::UNIT_CUBIC_METERS, entityClassName: Unit::class);

                $debugNote = sprintf(
                    'Delete unit "%s" and replace it by "%s".',
                    $unit->getName('en'),
                    $newUnit->getName('en'),
                );
                $config->changeDefaultRequestDataSet($debugNote)
                    ->setParameter('id', $unit->getId())
                    ->setParameter('newId', $newUnit->getId());
            })
            ->customizeByRouteName('admin_vat_delete', function (RouteConfig $config): void {
                $vat = $this->getPersistentReference(VatDataFixture::VAT_SECOND_LOW, Domain::FIRST_DOMAIN_ID, Vat::class);
                $newVat = $this->getPersistentReference(VatDataFixture::VAT_LOW, Domain::FIRST_DOMAIN_ID, Vat::class);

                $debugNote = sprintf('Delete VAT "%s" and replace it by "%s".', $vat->getName(), $newVat->getName());
                $config->changeDefaultRequestDataSet($debugNote)
                    ->setParameter('id', $vat->getId())
                    ->setParameter('newId', $newVat->getId());
            })
            ->customizeByRouteName('admin_redis_clean', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Only superadmin can clean the storefront query cache.')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('You can clean the storefront query cache when logged in as superadmin.')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_redis_show', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('You are not allowed to access storefront cache clean. Log in as superadmin.')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('As superadmin, you are allowed to access storefront cache clean.')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_currency_list', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Currency setting is available only to superadmin.')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Should be OK when logged in as "superadmin".')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_currency_delete', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Currency setting is available only to superadmin.')
                    ->setExpectedStatusCode(308);
            })
            ->customizeByRouteName('admin_currency_deleteconfirm', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Currency setting is available only to superadmin.')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Should be OK when logged in as "superadmin".')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_elasticsearch_entity_data', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Indexed data modal is available only to superadmin.')
                    ->setParameter('indexName', 'product')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Should be OK when logged in as "superadmin".')
                    ->setParameter('indexName', 'product')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_default_crondetail', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Use correct ID of cron module.')
                    ->setParameter('serviceId', DeleteOldCronModuleRunsCronModule::class);
            })
            ->customizeByRouteName('admin_blogcategory_edit', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('It is forbidden to edit blog category with ID 1 as it is the root.')
                    ->setExpectedStatusCode(404);
                $config->addExtraRequestDataSet('Editing normal category should be OK.')
                    ->setParameter('id', 2)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_stock_savesettings', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Route just for save stock setting form, route is always redirected without render own page.')
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_categoryseo_newfilters', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('It is forbidden to create category SEO combinations from category with ID 1 as it is the root category.')
                    ->setExpectedStatusCode(404);
                $config->addExtraRequestDataSet('Category SEO combinations from non-root category should be OK.')
                    ->setParameter('categoryId', 2)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_categoryseo_newcombinations', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('It is forbidden to create category SEO combinations from category with ID 1 as it is the root category.')
                    ->setExpectedStatusCode(404);
                $config->addExtraRequestDataSet('Category SEO combinations from non-root category should be OK.')
                    ->setParameter('categoryId', 2)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_categoryseo_readycombination', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Check route with data-fixture parameters.')
                    ->setParameter('categoryId', 8)
                    ->setParameter('selectedCategorySeoMixCombinationJson', '{"domainId":1,"categoryId":8,"flagId":1,"ordering":null,"parameterValueIdsByParameterIds":{"38":75,"40":79,"37":73,"39":77}}');
            })
            ->customizeByRouteName('admin_categoryseo_readycombination_edit', function (RouteConfig $config): void {
                $readyCategorySeoMix = $this->getPersistentReference(
                    ReadyCategorySeoDataFixture::READY_CATEGORY_SEO_ELECTRONICS_WITHOUT_HDMI_PROMOTION,
                    Domain::FIRST_DOMAIN_ID,
                    ReadyCategorySeoMix::class,
                );

                $config->changeDefaultRequestDataSet('Edit existing ready category SEO mix from fixtures.')
                    ->setParameter('id', $readyCategorySeoMix->getId());
            })
            ->customizeByRouteName('admin_unused_friendly_url_delete', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Unused friendly URL may be deleted only when there is any and CSRF token is provided')
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setParameter('domainId', Domain::FIRST_DOMAIN_ID)
                    ->setParameter('slug', 'unused-friendly-url');
            })
            ->customizeByRouteName('admin_administrator_enable-two-factor-authentication', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to edit superadmin (with ID 1)')
                    ->setParameter('twoFactorAuthenticationType', Administrator::TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH)
                    ->setExpectedStatusCode(302);
                $config->addExtraRequestDataSet('Editing normal administrator (with ID 2) should be OK.')
                    ->setParameter('id', 2)
                    ->setParameter('twoFactorAuthenticationType', Administrator::TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_administrator_disable-two-factor-authentication', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Standard admin is not allowed to edit superadmin (with ID 1)')
                    ->setExpectedStatusCode(302);
                $config->addExtraRequestDataSet('Two factor authentication is not enabled for normal administrator (with ID 2).')
                    ->setParameter('id', 2)
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_superadmin_two_factor_authentication', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Requirement of two-factor authentication is available only to superadmin.')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Login as "superadmin" to see requirement of two-factor authentication')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_cspheader_setting', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('CSP setting is available only to superadmin.')
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Login as "superadmin" to see CSP setting page')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName(['admin_customeruser_loginascustomeruser'], function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet()->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_languageconstant_edit', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Constants using translation keys from StoreFront')
                    ->setParameter('key', 'Cart');
            })
            ->customizeByRouteName('admin_languageconstant_delete', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Constants using translation keys from StoreFront')
                    ->setParameter('key', 'Cart');
            })
            ->customizeByRouteName('admin_product_productnamesbycatnums', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Use catnums instead of ID')
                    ->setParameter('catnums', '9177759,7700768,9146508')
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_localization_selectlocale', function (RouteConfig $config): void {
                /** @var \Shopsys\FrameworkBundle\Component\Domain\Domain $domain */
                $domain = $this->container->get(Domain::class);
                $config->changeDefaultRequestDataSet()
                    ->setParameter('locale', $domain->getDomainConfigById(Domain::FIRST_DOMAIN_ID)->getLocale())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_administrator_send-reset-password', function (RouteConfig $config): void {
                $config->addExtraRequestDataSet('Send reset password action should be OK.')
                    ->setParameter('id', 2)
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName(self::SUPERADMIN_MCP_REDIRECTING_ACTION_ROUTE_NAMES, function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Superadmin-only MCP actions are not accessible for standard admin users.')
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(308);
                $config->addExtraRequestDataSet('Superadmin-only MCP actions should redirect when logged in as "superadmin".')
                    ->setAuth(new BasicHttpAuth('superadmin', 'admin123'))
                    ->addCallDuringTestExecution($this->createAddCsrfTokenDuringTestExecutionCallback())
                    ->setExpectedStatusCode(302);
            })
            ->customizeByRouteName('admin_searchadmin_search', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('Use search "prod" string')
                    ->setParameter('search', 'prod')
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_administratorrolegroup_edit', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('First two role groups are system managed, so they can not be edited.')
                    ->setParameter('id', 3)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_administratorrolegroup_copy', function (RouteConfig $config): void {
                $config->changeDefaultRequestDataSet('First two role groups are system managed, so they can not be copied.')
                    ->setParameter('id', 3)
                    ->setExpectedStatusCode(200);
            })
            ->customizeByRouteName('admin_superadmin_mcp_oauth_authorize', function (RouteConfig $config): void {
                $config->skipRoute('OAuth authorization requires a registered client and redirect URI.');
            });
    }

    private function configureFrontendRoutes(RouteConfigCustomizer $routeConfigCustomizer): void
    {
        $routeConfigCustomizer->customize(function (RouteConfig $config, RouteInfo $info): void {
            if (preg_match('~^front_~', $info->getRouteName())) {
                $config->skipRoute('Frontend routes are not smoke tested anymore (JS Storefront is used)');
            }
        });
    }

    /**
     * @template T
     * @param class-string<T>|null $entityClassName
     * @return T
     */
    private function getPersistentReference(string $name, ?int $domainId = null, ?string $entityClassName = null)
    {
        /** @var \Shopsys\FrameworkBundle\Component\DataFixture\PersistentReferenceFacade $persistentReferenceFacade */
        $persistentReferenceFacade = $this->container
            ->get(PersistentReferenceFacade::class);

        if ($domainId !== null) {
            return $persistentReferenceFacade->getReferenceForDomain($name, $domainId, $entityClassName);
        }

        return $persistentReferenceFacade->getReference($name, $entityClassName);
    }

    private function isSingleDomain(): bool
    {
        /** @var \Shopsys\FrameworkBundle\Component\Domain\Domain $domain */
        $domain = $this->container->get(Domain::class);

        return count($domain->getAll()) === 1;
    }

    /**
     * @return callable(\Shopsys\HttpSmokeTesting\RequestDataSet, \Symfony\Component\DependencyInjection\ContainerInterface): void
     */
    private function createAddCsrfTokenDuringTestExecutionCallback(): callable
    {
        return function (RequestDataSet $requestDataSet, ContainerInterface $container): void {
            $container = $container->get('test.service_container');
            /** @var \Shopsys\FrameworkBundle\Component\Router\Security\RouteCsrfProtector $routeCsrfProtector */
            $routeCsrfProtector = $container->get(RouteCsrfProtector::class);
            /** @var \Symfony\Component\Security\Csrf\CsrfTokenManager $csrfTokenManager */
            $csrfTokenManager = $container->get('security.csrf.token_manager');

            $tokenId = $routeCsrfProtector->getCsrfTokenId($requestDataSet->getRouteName());
            $token = $csrfTokenManager->getToken($tokenId);

            $parameterName = RouteCsrfProtector::CSRF_TOKEN_REQUEST_PARAMETER;
            $requestDataSet->setParameter($parameterName, $token->getValue());
        };
    }
}

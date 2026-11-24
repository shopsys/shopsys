# CRUD Controller

## Actions

The five main actions of the CRUD Controller are:

- **List** - Display a list of entities that can be paginated, filtered, and sorted, etc.
- **Detail** - Display detail of an entity (read-only)
- **Create** - Allows to create a new entity. 
- **Edit** - Allows to edit an existing entity.
- **Delete** - Action to delete an entity.

!!! note

    Create, Edit, Detail, and Delete actions require a [Handler](handlers.md) to be configured.

### Routes

Crud controller generates pretty URLs for each action. The URL is generated based on the Controller name.

- `StoreController` -> `/admin/store/` (Same for `StoreCrudController`)
- `OrderController` -> `/admin/order/`
- `PriceListController` with `setRoutePrefix('/pricing')` -> `/admin/pricing/price-list/`

!!! note

    Base URL can be prefixed by CRUD Config method [setRoutePrefix](#setrouteprefixstring-routeprefix)

| ActionType | Route name                            | Route path                                   |
|------------|---------------------------------------|----------------------------------------------|
| `list`     | `admin_crud_{controller_name}_list`   | `/admin/{controller-name}/`                  |
| `detail`   | `admin_crud_{controller_name}_detail` | `/admin/{controller-name}/detail/{entityId}` |
| `create`   | `admin_crud_{controller_name}_create` | `/admin/{controller-name}/create`            |
| `edit`     | `admin_crud_{controller_name}_edit`   | `/admin/{controller-name}/edit/{entityId}`   |
| `delete`   | `admin_crud_{controller_name}_delete` | `/admin/{controller-name}/delete/{entityId}` |

### Role constant

Role constant used for permission checking is generated automatically from the controller name (e.g. `PriceListController` -> `ROLE_CRUD_PRICE_LIST`) and registered in the administrator role matrix.
If you want the controller to use an existing role instead, declare it with the `#[ForRole]` attribute on the controller class:

```php
#[CrudController(TransportGroup::class)]
#[ForRole(AdminRoleConstant::ROLE_TRANSPORT_AND_PAYMENT)]
class TransportGroupController extends AbstractCrudController
```

The role is then used by the built-in CRUD actions as well as by permission attributes on custom routes, and the controller does not register its own role in the role matrix — the referenced role must be provisioned by a role provider.
The attribute can also be placed on a [CRUD Controller extension](../getting-started/extending-existing-crud-controller.md) class to override the role of the extended controller.

See [Admin Rights and Access Control](../../admin-rights.md)

## Methods

Crud Controller provides several methods that allow you to customize the behavior of the controller.
These methods can be overridden to customize the controller behavior:

!!! warning "The actions themselves are final"

    `listAction()`, `detailAction()`, `createAction()`, `editAction()` and `deleteAction()` are `final`. They orchestrate the whole flow of the action — they dispatch the [hooks](handlers.md#hooks-system) of all registered extensions and carry the CSRF protection of the delete action — so overriding them would silently break those guarantees for everyone. Customize the actions through the methods described below.

    When an action flow genuinely cannot be expressed by them, opt out of it explicitly: disable the action with `$config->disableAction(ActionType::EDIT)` in `configure()` and register your own action with its own route. To render such an action with the CRUD layout, use the protected `renderAction()` and `getConfiguredActions()` methods.

### `configure(CrudConfig $config): void`

Configure general behavior of the controller. Customizable options are available [here](#crud-config).

```php
protected function configure(CrudConfig $config): void
{
    $config
        ->setEntityNameSingular(t('Product'))
        ->setEntityNamePlural(t('Products'))
        ->setMenuTitle(t('Products management'))
        ->setMenuSection('catalog');
}
```

### `configureActions(ActionsConfig $actions): void`

Configure actions for different page types. See [Actions](actions.md) for more details.

```php
protected function configureActions(ActionsConfig $actions): void
{
    $actions->add(
        ActionType::LIST,
        Action::create('export', t('Export'))
            ->linkToRoute('admin_product_export')
    );
}
```

### `configureDatagrid(Datagrid $datagrid): void`

Configure the datagrid for the list page. See [Configuring List Page](../getting-started/configure-list-page.md) for examples and the [Datagrid](../../datagrid/index.md) documentation for everything the datagrid offers: [fields](../../datagrid/fields.md), [row actions](../../datagrid/row-actions.md), the quick search, the [filters](../../datagrid/filters.md) and the [conditions narrowing the records](../../datagrid/narrowing.md).

```php
protected function configureDatagrid(Datagrid $datagrid): void
{
    $datagrid
        ->add('number', [
            'label' => t('Order Nr.'),
        ])
        ->add('createdAt', [
            'label' => t('Created at'),
        ])
        ->add('domainId', [
            'label' => t('Domain ID'),
        ])
    ;
}
```

### `configureQuery(QueryBuilder $queryBuilder): void`

Shape the base query of the list page — fixed conditions, joins, computed columns, an ordering — including conditions derived from the context of the list, such as the selected domain. The root entity is aliased `o`. Keep the conditions parameterized.

```php
protected function configureQuery(QueryBuilder $queryBuilder): void
{
    $queryBuilder
        ->andWhere('o.deleted = :deleted')
        ->setParameter('deleted', false);
}
```

The text the administrator searches for and the filter rules they compose are declared as [searchable fields](../../datagrid/narrowing.md#quick-search) and [filters](../../datagrid/filters.md) in `configureDatagrid()` instead. Only those are known to the datagrid: it answers 422 for an invalid filter and turns drag-and-drop ordering off while they narrow the list.

`configureQuery()` runs when the adapter is created, before the datagrid reads the request, so the state of the datagrid is not available there. Read the selected domain yourself — for a list with the domain switcher (`DomainControlType::SWITCHER`) from `AdminDomainTabsFacade`, e.g. to list only the transports enabled on the selected domain:

```php
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Model\Transport\TransportDomain;

public function __construct(
    protected readonly AdminDomainTabsFacade $adminDomainTabsFacade,
) {
}

protected function configureQuery(QueryBuilder $queryBuilder): void
{
    $queryBuilder
        ->andWhere(sprintf(
            'EXISTS (SELECT 1 FROM %s td WHERE td.transport = o AND td.domainId = :domainId AND td.enabled = true)',
            TransportDomain::class,
        ))
        ->setParameter('domainId', $this->adminDomainTabsFacade->getSelectedDomainId());
}
```

For a list with the domain filter, resolve the scope by `DomainControlScopeFactory`, see [Showing per-domain values in a column](#showing-per-domain-values-in-a-column).

### List domain control

A list of an entity implementing `\Shopsys\FrameworkBundle\Component\Domain\Entity\DomainSeparatedEntityInterface` displays the **domain filter** above the datagrid and filters the list query by the selected domain **automatically** — no `configure()` or `configureQuery()` code is needed.

A selected domain limits the list to that domain, and the "All domains" option limits it to the domains available to the administrator.
The filter remembers its selection under a namespace generated from the controller name, and hides itself when only one domain is available.
It is rendered as a row of domain tabs above the datagrid; a list offering a quick search or a filter renders it as a compact select in a card beside them.

Use `setListDomainControl()` in `configure()` to change the default:

```php
use Shopsys\AdministrationBundle\Component\Datagrid\DomainControl\DomainControlType;

public function configure(CrudConfig $config): void
{
    $config->setListDomainControl(DomainControlType::FILTER, [1, 3], 'crud_shared_selection');
}
```

- `DomainControlType::FILTER` displays a per-list filter with an "All domains" option.
  The optional `$allowedDomainIds` argument restricts the filter to the specified domain IDs; the list is always intersected with the domains available to the administrator.
  The optional `$filterNamespace` argument overrides the generated namespace — pass the same value in two controllers to share the selection between their lists.
- `DomainControlType::SWITCHER` displays the global administration domain switcher.
  It always returns one selected domain ID and supports neither `$allowedDomainIds` nor `$filterNamespace`.
  Use it on lists whose create and edit actions are bound to the globally selected domain.
- Both take the optional `$domainIdPath` — the path to the domain ID the list is limited by, for an entity related to a domain in another way than by implementing `DomainSeparatedEntityInterface` (see below).
- `DomainControlType::NONE` displays no domain control and applies no domain condition. Use it to opt an entity belonging to a domain out of the automatic filtering.

The domain condition is applied whenever the control is enabled, even when only one domain is available — a list must never show records of a domain the administrator has no access to.

#### Automatic domain field

When the domain filter offers more than one domain, a field displaying the domain of every record is added to the datagrid automatically as the last one. A path leading through a collection (`domains.domainId`) has no single domain to display, so no field is added for it.

Adding the field yourself takes precedence over the automatic one, which is the way to change its label, position or visibility:

```php
protected function configureDatagrid(Datagrid $datagrid): void
{
    $datagrid
        ->add('name', ['label' => t('Name')])
        ->add('domainId', ['label' => t('Shop')]);
}
```

Displaying the domain and filtering by it are independent — hiding the field (`'visible' => false`) never widens the listed records. Use `DomainControlType::NONE` to turn the filtering off as well.

#### Entities without `DomainSeparatedEntityInterface`

Such an entity displays no domain control and no domain condition. When the entity is related to a domain in another way, enable the control with the path to its domain ID — a path through a collection matches a record related to any of the selected domains:

```php
public function configure(CrudConfig $config): void
{
    $config->setListDomainControl(DomainControlType::FILTER, domainIdPath: 'domains.domainId');
}
```

Enabled without the path, the control only offers the domain choice and nothing is applied to the list query. A condition of your own on the selected domain then belongs to [`configureQuery()`](#configurequeryquerybuilder-querybuilder-void).

#### Showing per-domain values in a column

To show a per-domain value (status, publish date, …), select the value for the selected domain, or aggregate it over the domains of the list when "All domains" is selected. Inject `DomainControlScopeFactory` into your controller to resolve the same scope the datagrid works with:

```php
protected function configureQuery(QueryBuilder $queryBuilder): void
{
    $domainControlScope = $this->domainControlScopeFactory->create(
        $this->definition->getConfig()->getDomainControlConfig(),
        $this->definition->entityClass,
    );

    // null when the list has no domain control
    if ($domainControlScope === null) {
        return;
    }

    $queryBuilder
        ->addSelect(sprintf(
            '(SELECT MIN(bad.status) FROM %s bad WHERE bad.blogArticle = o AND bad.domainId IN (:domainIds)) AS domainStatus',
            BlogArticleDomain::class,
        ))
        ->setParameter('domainIds', $domainControlScope->getEffectiveDomainIds());
}
```

The scope holds `$selectedDomainId` (null when "All domains" is selected), `$filterNamespace` and `$domainIds`. `getEffectiveDomainIds()` returns the selected domain, or the domains of the list when "All domains" is selected.
A subselect is used instead of a join to keep one row per entity.

Such a value does not map to a property of the listed entity, so display it with a `virtual` datagrid field whose `transform` reads it from the row:

```php
$datagrid->add('status', [
    'label' => t('Status'),
    'virtual' => true,
    'transform' => fn (mixed $value, array $row): mixed => $row['domainStatus'] ?? null,
]);
```

### `configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void`

Configure the form for create and edit pages. The `$entity` parameter is `null` for create action and contains the entity being edited for edit action.

The `CrudFormConfigurator` provides two mutually exclusive approaches — you must pick one:

**Use an existing FormType class:**

```php
protected function configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void
{
    $formConfigurator->useFormType(BrandFormType::class, [
        'brand' => $entity,
    ]);
}
```

**Or build the form inline using the builder:**

```php
protected function configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void
{
    $formConfigurator->useBuilder()
        ->add('name', TextType::class, [
            'label' => t('Name'),
            'required' => true,
        ])
        ->add('description', TextareaType::class, [
            'label' => t('Description'),
            'required' => false,
        ]);
}
```

!!! warning "Mutually exclusive modes"

    Calling `useFormType()` after `useBuilder()` (or vice versa) throws `CrudFormAlreadyConfiguredException`. This also applies to [extensions](../getting-started/extending-existing-crud-controller.md#extending-forms) — if the controller uses `useFormType()`, extensions cannot call `useBuilder()`. When using `useBuilder()`, extensions can call `useBuilder()` too and will receive the same builder instance to add their fields.

## Templates and parameters

The pages are rendered by the templates in `@ShopsysAdministration/crud/` (`list.html.twig`, `new.html.twig`, `edit.html.twig`, `detail.html.twig`).
To add content to a page, replace the template of the action with [`setTemplate()`](#settemplateactiontype-actiontype-string-template) in `configure()` and extend the default template:

```php
$config
    ->setTemplate(ActionType::EDIT, '@ShopsysAdministration/content/productReview/edit.html.twig')
;
```

The templates define empty blocks around the main content, so the extending template only overrides the block at the position it needs — no `parent()` calls required:

| Template | Blocks (in order) |
|---|---|
| `new.html.twig`, `edit.html.twig` | `before_form`, `form`, `after_form` (+ `entity_log` on the edit page, see below) |
| `list.html.twig` | `datagrid_controls`, `before_grid`, `grid`, `after_grid` |

```twig
{% extends '@ShopsysAdministration/crud/edit.html.twig' %}

{% block before_form %}
    {{ include('@ShopsysAdministration/content/productReview/basicInformation.html.twig', { productReview: entity }) }}
{% endblock %}
```

The edit page passes the displayed record to the template as `entity`. The list page passes the view of the datagrid as `grid` and its state as `datagridState` — the `datagrid_controls` block renders the domain control, the quick search and the filter from it by `component('Admin:Grid:Controls', { state: datagridState, gridView: grid })`. Other variables the template needs are provided by [`configureTemplateParameters()`](#template-parameters) described below.

### Template parameters

Override `configureTemplateParameters(CrudTemplateParameters $templateParameters): void` to set additional variables passed to the template of the rendered action. Do nothing when the action needs no extra data (the default).
The context of the rendered action is carried by `$templateParameters` itself, the same way `CrudFormConfigurator` carries `getActionType()` in `configureForm()`.

```php
use Shopsys\AdministrationBundle\Component\Config\ActionType;
use Shopsys\AdministrationBundle\Component\Crud\Template\CrudTemplateParameters;
use Shopsys\FrameworkBundle\Model\Blog\Author\BlogArticleAuthor;

protected function configureTemplateParameters(CrudTemplateParameters $templateParameters): void
{
    if ($templateParameters->isAction(ActionType::EDIT)) {
        $templateParameters->set(
            'gridView',
            $this->createBlogArticlesGrid($templateParameters->getEntity(BlogArticleAuthor::class))->createView(),
        );
    }
}
```

`getEntity()` returns the displayed entity narrowed to the given class. It throws an exception with a clear message when the action displays no entity or when the entity is of a different class, and PHPStan analyses the returned value with the concrete type, so no `Assert::isInstanceOf()` or `@var` annotation is needed.

Use `hasEntity()` when a variable depends on the displayed record rather than on a specific action, e.g. an extension adding a widget to every page showing an order:

```php
public function configureTemplateParameters(CrudTemplateParameters $templateParameters): void
{
    if ($templateParameters->hasEntity()) {
        $templateParameters->set(
            'orderHistoryWidget',
            $this->createOrderHistoryWidget($templateParameters->getEntity(Order::class)),
        );
    }
}
```

`CrudTemplateParameters` provides:

- `getActionType()` and `isAction(ActionType ...$actionTypes)` — the rendered action, `isAction()` matches any of the given actions
- `hasEntity()` and `getEntity(string $entityClass)` — the displayed entity; only the edit action displays one, the list, detail and create actions have none
- `set(string $name, mixed $value)` — sets a variable, chainable
- `has(string $name)` and `get(string $name)` — read a variable of the action itself (`title`, `form`, ...) or one set earlier by the controller, e.g. to build on it in an extension

[Extensions](../getting-started/extending-existing-crud-controller.md#templates-and-additional-parameters) provide the same method and are called after the controller, so they can read what the controller has set.

### Change history on the edit page

The edit page displays the change history of the record (the `Admin:EntityLogTimeline` component) in the `entity_log` block below the form
whenever the entity has [entity logging](../../../model/log-entity-changes.md) enabled by the `#[Loggable]` attribute.
Nothing has to be configured to get it — an entity that is logged shows its log.
A custom edit template can replace or remove the history by overriding the `entity_log` block.

## CRUD Config

The `CrudConfig` class is used to configure the behavior of the Crud Controller. It is used in the `configure` method of the Crud Controller.

### Titles, breadcrumbs and pretitle

All page labels are derived from a single source — the **singular** and **plural** entity name — which are generated automatically from the entity class name using English singular/plural inflection. For example, entity `OrderItem` produces singular "Order item" and plural "Order items". These generated names are registered as translation keys automatically — no manual `t()` wrapping is needed for defaults.

The action and the entity name are never concatenated into a single declined phrase (such as "Editing Order item"), because that is grammatically broken in inflected languages (e.g. Czech "Editace Sklad"). Instead each label keeps the entity name in the nominative case and conveys the action separately:

| Page   | Pretitle (above the heading) | Heading & browser tab title    | Breadcrumb                            |
|--------|------------------------------|--------------------------------|---------------------------------------|
| list   | `Overview`                   | plural (e.g. "Orders")         | plural (menu label)                   |
| create | `New record`                 | singular (e.g. "Order")        | `New record`                          |
| edit   | `Editing`                    | singular `·` record name       | `Editing a record - {record name}`    |
| detail | `Detail`                     | singular `·` record name       | `Record detail - {record name}`       |

- The **pretitle** is a static, action-specific label rendered in the page templates.
- The **heading** (and browser tab title) is the entity name; for edit/detail the concrete record's human-readable name is appended after a `·` separator.
- The **breadcrumb** uses a generic, entity-independent phrase (using the word "record") so it stays grammatically correct; for edit/detail it is overridden at runtime with the record name.

For the record name to be shown, the entity returned by the handler's `getById()` must implement [`Presentable`]({{github.link}}/packages/framework/src/Component/Utils/Presentable.php) (`toHumanReadable()`); this is required by the `ReadHandlerInterface` contract.

### Methods

#### `setEntityNameSingular(string $entityNameSingular)` and `setEntityNamePlural(string $entityNamePlural)`

Override the automatically derived singular/plural entity name. Wrap the value in `t()` so it gets picked up for translation. Set these only when the automatic English inflection is wrong (e.g. irregular plurals) or you want a different label than the entity class name.

```php
$config
    ->setEntityNameSingular(t('Order'))
    ->setEntityNamePlural(t('Orders'));
```

#### `setMenuTitle(string $menuTitle)`

Sets a custom title for the menu item. By default, the pluralized entity name is used (e.g. "Orders" for `Order` entity).

```php
$config->setMenuTitle(t('Orders management'));
```

#### `enableAction(ActionType|array $actions)` and `disableAction(ActionType|array $actions)`

Those methods are used to enable or disable actions for the given entity.

If you want for example to disable the `delete` action you can simply call `$config->disableAction(ActionType::DELETE)`.

!!! note

     You can only enable/disable actions that have a corresponding handler registered. More about handlers can be found in the [Handlers](../reference/handlers.md) reference.

#### `disable(bool $disabled)`

Fully disable the CRUD Controller that will not be accessible by the user.

#### `setCustomRoleSection(string $roleSection)`

By default, Menu section is used as role section. The role sections copy the root-level sections of the administration menu and share their names, so a controller placed in a root-level menu section gets the matching role section automatically. If you want to use a custom role section (e.g. when `$menuSection` is a nested menu item), you can set it using this method.

Role sections can be found in the `Shopsys\AdministrationBundle\Component\Security\Role\AdminRoleSectionsProvider` class.

#### `setRoutePrefix(string $routePrefix)`

Set a prefix for the CRUD Controller routes. The prefix is added to the base URL of the CRUD Controller.

Example:

```php
// ProductsController

    protected function configure(CrudConfig $config): void
    {
        $config
            ->setRoutePrefix('/new/')
        ;
    }
```

The URL for the `list` action will be `/admin/new/products/` instead of `/admin/products/`.


#### `visibleInMenu(bool $visible)`

Specify if the CRUD Controller should be visible or not in the administration menu. This can be useful if you want to create a controller that is not directly accessible by the user or should be accessed from another controller.

#### `setMenuSection(string $menuSection, ?string $submenuSection = null, string|array $position = 'last')`

You can specify where the Crud Controller will be displayed in the administration menu.

`$menuSection` is the name of the menu section, usually a root-level one. The whole menu is searched for it, so it can be a nested section as well.
`$submenuSection` can be used to specify a submenu item.
`$position` controls the order of the item among its siblings in the target (sub)section. It accepts `'first'`, `'last'` (default), `['before' => '<siblingName>']`, or `['after' => '<siblingName>']`, where the sibling name is the menu item name of an existing sibling. When the referenced sibling is not present, the item is appended last. See [Positioning menu items](../../administration-menu.md#positioning-menu-items) for details.

Examples:
- `$config->setMenuSection('catalog')` will create Crud controller item under `Catalog` section
- `$config->setMenuSection('catalog', 'parameters_section')` will create Crud controller under `Catalog -> Parameters` section
- `$config->setMenuSection('transport_and_payment', null, ['after' => 'payments'])` will place the item in the `Shipping, payments and stock` section right after the `payments` item

#### `setMenuIcon(string $icon)`

Set an icon for the root-level CRUD menu item created by this controller. The icon is only applied when the controller is placed directly under the menu root (i.e. when `menuSection` is the root).
Icons are not used for CRUD items in nested menu sections.

Example:

```php
$config
    ->setMenuIcon('cart')
;
```

#### `setTemplate(ActionType $actionType, string $template)`

Overrides the template rendered by the given action (`list`, `detail`, `create`, or `edit` — the `delete` action renders no template and throws an exception).
The custom template receives the same variables as the default one, extended by [`configureTemplateParameters()`](#template-parameters) of the controller and its extensions.

```php
$config
    ->setTemplate(ActionType::EDIT, '@ShopsysAdministration/content/blogArticleAuthor/edit.html.twig')
;
```

The default templates live in the `@ShopsysAdministration/crud/` directory — extend them in the custom template to keep the page layout and only override the block where the extra content belongs, see [Templates and parameters](#templates-and-parameters).
In an [extension](../getting-started/extending-existing-crud-controller.md#templates-and-additional-parameters), `setTemplate()` replaces the template the controller configured, so extend the controller's template instead of the default one.

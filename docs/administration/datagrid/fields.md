# Fields

Fields are the building blocks of a datagrid. They are used to define the columns of the datagrid and to specify how the data should be displayed.

## Configuration

Fields are defined by the `Datagrid` class using the `add(string $name, array $options)`, `update(string $name, array $options)` and `remove(string $name)` methods. The `$name` parameter is the name of the field and the `$options` parameter is an array of options that define the behavior of the field.

In case you are using `OrmAdapter`, you can use dot notation to access nested properties of the entity. Here are some examples of how to define field names:

- `$datagrid->add('domainId')` - This will fetch the `domainId` property of the entity.
- `$datagrid->add('currency.code')` - This will join the `currency` relation and fetch the `code` property of the `Currency` entity.
- `$datagrid->add('status.name')` - This will join the `status` relation and look for the `name` property of the `Status` entity. In this case `Status` is a translatable entity and the `name` property is a translatable field. The datagrid will automatically fetch the correct translation based on the current locale.
- `$datagrid->add('currency')` - This will fetch the `Currency` entity. In this case you need to define `template`, `transform` or `visible` to `false` option to tell datagrid how to display this object.
- `$datagrid->add('translations.name')` - This will fetch the translated `name` property explicitly. A translated field is found even without naming the `translations` relation, so this is only needed when the entity itself has a field of the same name — then the field of the entity wins and the translated one has to be addressed this way.
- `$datagrid->add('items.name')` - This will fetch the `name` property of every entity in the `items` to-many relation, see [Values of a to-many relation](#values-of-a-to-many-relation).
- `$datagrid->add('items')` - This will fetch the entities of the `items` to-many relation. As with the `Currency` entity, you need to define `template`, `transform` or `visible` to `false` option to tell datagrid how to display them.

### Values of a to-many relation

A path through a to-many relation lists all the values of a record, while the record itself is still listed once:

```php
$datagrid->add('items.name', [
    'label' => t('Items'),
    'searchable' => true,
]);
```

- The value of the field is a list with one value per related row, e.g. `['Book', 'Pen']`, empty for a record without any value. A value repeats when the rows share it — `items.quantity` of an order with two single pieces is `[1, 1]`, `items.order` lists the order once per item. Remove the repetitions by a `transform` when you do not want them.
- The values are in ascending order, text alphabetically in the language of the administration, entities (`items`) by their identifier. Values PostgreSQL cannot order, such as of a `json` column, stay unordered. A missing value, such as the catalog number of an order item without a product in `items.product.catnum`, is left out.
- Without a `template` or a `transform`, a list of texts or numbers is displayed separated by commas. Display other values, such as dates or money, by a `template` or a `transform`.
- The field cannot be sorted by, and setting it by `setDefaultOrder()` fails.
- The quick search and the filter match a record when some of its values match, see [Paths and collections](./narrowing.md#paths-and-collections).

The values are fetched for the displayed page by one query per path. Entities with a composite identifier cannot be listed this way.

!!! note

    All the values of the displayed records are fetched, their number is not limited. Use such a path for a relation with a few rows per record, such as the items of an order. For a relation with many rows, such as the products of a category, fetch what you display (their count, the first few of them) by a `virtual` field with a `transform` instead.

Prefer a path to the value you display over the entities. A template reading an association of the listed entities, such as `item.product.name` of `items`, loads it by one query per entity, while `$datagrid->add('items.product.name')` fetches all the names by a single query.

### Options

The following options are available for fields:

- `label` - The label of the field. It is displayed in the header of the column.
- `visible` - If set to `true`, the field is displayed in the datagrid. If set to `false`, the field is hidden, but fetching the data is still performed.
- `sortable` - If set to `true`, the field can be sorted by clicking on the column header.
- `virtual` - If set to `true`, the field is not fetched from the data source.
- `help` - The help text that is displayed next to label in column header.
- `template` - The template that is used to render the field. The template is a path to a Twig template file. Look at the [Define your own column template](../internal-grid/grid-rendering-customization.md#1-define-your-own-column-template) section for more information about the template.
- `transform` - A callback function that is used to transform the data right after data are fetched. The callback function receives the value of the field as the first parameter, row as the second argument and all rows as the third parameter.
- `property` - The property of the entity that is used to fetch the data. If not set, the field name is used as the property name.
  It can also be an array of properties - then all of them are fetched and the value of the field is an array of their values indexed by the property (e.g. `['lastName' => 'Doe', 'firstName' => 'John']`).
  Such a field is sorted by all the properties in the given order, `transform` receives the whole array and without `template` (or `transform`) the values are simply joined with a space.
  See [Template of a field combining multiple properties](#template-of-a-field-combining-multiple-properties) for how to render the values.
- `role` - Role constant (e.g. `ROLE_PRODUCT`) the administrator needs to see the field. The field is then neither fetched nor displayed for other administrators, the quick search does not search in it and no filter over its properties is offered to them. If not set, the role of the datagrid (the CRUD controller) is used.
  A filter reaching the same column by another path (through an association leading back to the listed entity, such as `items.order.<property>`) is not recognized — do not declare such a filter.
- `permission` - Permission (`Shopsys\FrameworkBundle\Component\Security\Role\Permission`) on the role the administrator needs to see the field. If not set, `Permission::VIEW` is used. The field is restricted only when `role` or `permission` is set.
- `class` - CSS class added to the header and the cells of the column, e.g. `text-end` for numeric columns.
- `searchable` - `true` adds every property of the field to the quick search of the datagrid, `new Searchable(paths: [...], label: ...)` only some of them. Only text and UUID can be searched, see [Quick search](./narrowing.md#quick-search).
- `filterable` - If set to `true`, the filter of the datagrid offers a rule over this field, picked by the value its path leads to. See [Filters of the fields](./filters.md#filters-of-the-fields).

```php
$datagrid->add('name', [
    'label' => t('Name'),
    'sortable' => true,
    'help' => t('The name of the product'),
    'template' => '@ShopsysFramework/Admin/Content/Product/datagridField_name.html.twig',
    'transform' => function (string $value, array $row, array $results) {
        return strtoupper($value);
    },
]);
```

## Template of a field combining multiple properties

When the `property` option is an array, the field has no single value to render, so it usually needs a `template`.
The template receives the same variables as any other [column template](../internal-grid/grid-rendering-customization.md#1-define-your-own-column-template), only `value` is an array of the fetched values indexed by the property names, in the order they are listed in the `property` option:

```php
$datagrid->add('product', [
    'label' => t('Product'),
    'property' => ['productName', 'catnum', 'product.id'],
    'template' => '@ShopsysAdministration/content/productReview/grid/product.html.twig',
]);
```

```twig
{# value = {'productName': 'Canon EOS 700D', 'catnum': '7700768', 'product.id': 1} #}
{{ value.productName }}
{% if value['product.id'] is not null %}
    <a href="{{ url('admin_product_edit', { id: value['product.id'] }) }}">
        {{ ux_icon('forward-page', {class: 'icon-sm'}) }}
    </a>
{% endif %}

<div class="small text-secondary">{{ value.catnum }}</div>
```

Keep these rules in mind:

- A property in dot notation keeps the dot in its key, so it must be accessed with the bracket syntax (`value['product.id']`). The dot syntax (`value.product.id`) would look for a nested `product` array and fail.
- A property of an optional relation (e.g. `product.id` of a review whose product was deleted) is `null` when the relation is missing, so check it before using it in a link or a method call.
- The `row` variable still contains each fetched property under its own key (`row['product.id']`), the same way as for fields with a single property. Prefer `value` though - it only contains the properties of the field and does not depend on which other fields the datagrid defines.
- When `transform` is set as well, the array is passed to the callback and `value` in the template is whatever the callback returns. It is handy to turn the array into an object or a DTO before rendering.
- Sorting by the column orders the rows by all the properties in the given order, so put the most significant property first (`['lastName', 'firstName']`).

## Examples

```php

$datagrid
    
    // You can use dot notation to access nested properties of the entity
    ->add('status.name', [
        'label' => t('Status name'),
    ])
    
    // or you can use the property option
    ->add('status', [
        'label' => t('Status name'),
        'property' => 'status.name',
    ])

    // You can combine multiple properties in one field, the template then reads them from the `value` array
    ->add('customer', [
        'label' => t('Customer'),
        'property' => ['lastName', 'firstName', 'customerUser.id'],
        'template' => '@ShopsysAdministration/content/order/grid/customer.html.twig',
    ])

    // Without a template the values are joined with a space, e.g. "Doe John"
    ->add('customerName', [
        'label' => t('Customer'),
        'property' => ['lastName', 'firstName'],
    ])

    // The column is displayed only to administrators allowed to view products, aligned to the right
    ->add('purchasePrice', [
        'label' => t('Purchase price'),
        'role' => 'ROLE_PRODUCT',
        'class' => 'text-end',
    ])

    // The column is displayed only to administrators allowed to edit records of this datagrid
    ->add('internalNote', [
        'label' => t('Internal note'),
        'permission' => Permission::EDIT,
    ])
    
    // You can use the transform option to modify the value of the field
    ->add('status', [
        'transform' => function (Status $status, array $row, array $results) {
            if ($status->isDeleted()) {
                return t('Deleted');
            }

            return $status->getId();
        },
    ])
    
    // You can also use the transform option to prefetch some data at once and use it
    ->add('isVisible', [
        'property' => 'id',
        'transform' => function (int $value, array $row, array $results) {
            $productIds = array_column($results, 'id');
            
            // Be sure that you are not making multiple queries for the same data
            $productVisibility = $this->productVisibilityFacade->getProductVisibilityIndexedByProductId($productIds);

            return $productVisibility[$value];
        },
    ])
;

```

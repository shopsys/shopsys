# MCP server

Shopsys Platform includes a production MCP server for external AI clients such as Claude Code or Codex CLI.

In practice, this gives a project team a controlled way to let an AI client read selected project data and make changes through dedicated tools.

[TOC]

## What the MCP server means in practice

For administrators, it means:

- an AI client can connect to the project over MCP
- it can inspect only the schema that the application explicitly exposes
- it can run validated read-only SQL over that exposed schema
- it can change data only through write tools, and the changes made by some of them wait for the approval of the administrator who owns the token
- access can be granted either through browser-based OAuth or through manually generated tokens

For developers, it means:

- MCP exposure must be configured explicitly in code
- the AI client never gets automatic access to the whole database
- SQL access is intentionally limited to a validated read-only subset
- every write is a PHP class that decides what can be changed and how

The MCP server does not:

- it does not expose the whole database automatically
- it does not allow writing SQL queries (the Veverka tools pass only read queries to Veverka, which allows nothing else)
- it does not include any built-in AI orchestration or agent workflow

## What an AI client can do

The MCP server exposes the following read tools:

1. `getDatabaseTableNames`
   Returns the list of database tables that are intentionally exposed to MCP clients.
2. `getDatabaseSchema`
   Returns the exposed schema for selected tables, including columns, primary keys, and foreign keys.
3. `executeSql`
   Executes a validated read-only SQL query against the exposed schema.
4. `getDomains`
   Returns the domains with their IDs, names, locales, and URLs, which the write tools use as keys of their inputs.
5. `getVeverkaSchema`
   Returns the description of the analytics data stored in [Veverka](../../integration/veverka.md): the available tables with their columns and the limits of the queries.
6. `executeVeverkaSql`
   Executes a read-only SQL query on the analytics data in Veverka.
   The platform does not check the query, Veverka allows only a single read-only query and limits its time and the size of its result.

For an end user, this means the AI client can answer questions about the project’s data model and query selected business data, but only within the boundaries explicitly allowed by the application.

The AI client can also change data, but only through write tools that the application provides.
Shopsys Platform ships with tools that create a blog article as a draft and edit blog articles.
Some write tools do not change the data right away.
They wait until the administrator who owns the MCP token approves the change in administration, in the user menu under "MCP change requests".
The blog article edit waits for the approval unless the article is a draft on all domains the edit affects.
A change in a locale affects all domains with that locale.
A project can add its own write tools, see [Adding a write tool](#adding-a-write-tool).

## How users authenticate

The MCP server supports two authentication paths.

### Manual token

This is the fallback path for clients that do not support browser-based OAuth login.

An administrator generates the token in Shopsys administration and then configures the MCP client with that token manually.

### Browser-based client authorization

This is the preferred path for clients that support OAuth-based login.

The MCP client starts the OAuth flow, the administrator confirms access in Shopsys administration, and the client then receives an MCP bearer token automatically.

The detailed OAuth flow is described in [MCP browser authentication flow](./mcp-browser-auth-flow.md).

## Administration page

The MCP administration page is available under:

- `Settings > Superadmin > MCP server`

It is restricted to superadministrators and provides the MCP token overview and client setup guidance.

## Runtime configuration

The MCP server is enabled only when both environment variables are configured:

- `MCP_DATABASE_USER`
- `MCP_DATABASE_PASSWORD`

If either value is missing or empty, MCP runtime features are disabled. In that state, MCP administration links are hidden, direct access to MCP administration URLs returns HTTP 404, OAuth/runtime entrypoints are not available, and MCP schema generation is skipped.

For local development and for CI builds, Shopsys Platform provides default values in `.env`, and the application prepares the MCP database role itself when it creates the database schema. For production deployments, set both variables explicitly and create the role yourself (it requires a database superuser, so you may need to ask your hosting or devops to prepare it). We strongly recommend using a dedicated PostgreSQL user for the MCP connection.

The role must exist before the database migrations run, because they grant it the access to the views in the `mcp` schema (see [How SQL execution stays bounded](#how-sql-execution-stays-bounded)).
The dedicated user needs only to log in, connect to the database, and look up objects in the `public` schema:

```sql
CREATE ROLE "<mcp-user>" WITH LOGIN PASSWORD '<password>' CONNECTION LIMIT 10 NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
GRANT CONNECT ON DATABASE "<database>" TO "<mcp-user>";
GRANT USAGE ON SCHEMA public TO "<mcp-user>";
ALTER ROLE "<mcp-user>" SET search_path = mcp;
ALTER ROLE "<mcp-user>" SET default_transaction_read_only = on;
```

The MCP connection sets the search path and the read-only mode itself, the role defaults keep them in place when a connection pooler resets the session.
The `USAGE` privilege is needed because PostgreSQL inlines SQL functions used in expression indexes (for example `normalized()`) with the privileges of the querying role, and the migrations fail when the role does not have it.
Do not grant the user any privileges on the tables in the `public` schema. The SQL validator rejects references outside the `mcp` schema, and without such privileges the database itself keeps MCP queries away from the tables as well.
A read-only role prepared by the hosting is often a member of a group with access to the tables, such as the built-in `pg_read_all_data`, revoke such memberships as well.
Use the dedicated role on every environment whose database holds production data, including development and staging servers with a copy of it. When `MCP_DATABASE_USER` is the application database user, only the search path and the SQL validator keep MCP queries away from the hidden columns, the database does not.
The post-deploy task `check_mcp_database_role_privileges` (see [Post-Deploy Tasks](../../introduction/post-deploy-tasks.md)) verifies after every deploy that a dedicated MCP role can read no table in the `public` schema and has no default privileges on the tables created there. If the privileges are not reduced, the non-blocking deploy phase fails with the `REVOKE` statements to run. The task is skipped when `MCP_DATABASE_USER` is the application database user.
For the same reason, avoid `SECURITY DEFINER` functions in the `public` schema, the role could call them with the privileges of their owner.

The statement timeout of the MCP connection limits how long a query runs, but not how much memory it uses.
The MCP connection therefore also sets `work_mem` for every session (`query.work_mem_kb` in the bundle configuration, `4MB` by default, which is the default of PostgreSQL), so the memory of sorts and hashes stays low even when the server raises it globally.
The size of temporary files can be limited only for the role, and setting `temp_file_limit` requires a superuser. We recommend setting both for the role:

```sql
ALTER ROLE "<mcp-user>" SET work_mem = '4MB';
ALTER ROLE "<mcp-user>" SET temp_file_limit = '256MB';
```

## What developers need to configure

Shopsys Platform ships with the MCP exposure already decided: all entities and fields defined by the platform are exposed, except for the security-sensitive ones (for example authentication tokens, password hashes, or setting values), which are explicitly marked as hidden. A project therefore does not need to configure anything to get the complete data model available through MCP.

This includes customer personal data (names, e-mails, addresses, orders). If your data-protection requirements demand it, hide the additional fields or entities as described below.

The exposure is explicit in the code, not implicit: every Doctrine entity and every mapped field carries an attribute with the reviewed decision, and a PHPStan rule enforces it (see [How this is enforced](#how-this-is-enforced)). A new entity or field is never exposed just because it exists, it has to be marked first.
This matters mainly for your own code. When you add an entity or a field in the project, or want to change the platform's decision (hide an additional field, or expose one that is hidden by default), override the entity and set the attributes as described below.

The expected setup for an entity or a field that you add or change is simple:

1. decide whether an entity should be exposed at all
2. mark the entity with `#[AsMcpTable(exposed: ...)]`
3. if the entity is exposed, mark each relevant mapped field or association with `#[AsMcpColumn(exposed: ...)]`

In other words:

- `AsMcpTable` is the table-level decision
- `AsMcpColumn` is the field-level decision inside that table

They are complementary, not alternatives. `AsMcpColumn` does not replace `AsMcpTable`. An entity must first be handled at table level, and then its individual fields must be handled at column level.

### Table exposure

Expose an entity as an MCP table:

```php
#[AsMcpTable(exposed: true)]
class Product
{
}
```

Explicitly declare that an entity must not be exposed:

```php
#[AsMcpTable(exposed: false)]
class AdministratorMcpToken
{
}
```

`false` means: this entity was reviewed deliberately and must not be exposed.

The `exposed` argument defaults to `true`, so `#[AsMcpTable]` and `#[AsMcpColumn]` without an argument mean exposed, which is the short form the platform's own entities use.

### Column exposure

Expose a mapped property:

```php
#[AsMcpColumn(exposed: true)]
protected $name;
```

Explicitly declare that a mapped property must not be exposed:

```php
#[AsMcpColumn(exposed: false)]
protected $secretValue;
```

Again, `false` means explicit opt-out after review.

The join table of a many-to-many association is a table without an entity of its own, so it is exposed by `#[AsMcpColumn]` on the owning-side property of the association (the one without `mappedBy`). Both join columns of the table become queryable, `exposed: false` keeps the join table hidden. The inverse side is not annotated.

```php
#[AsMcpColumn(exposed: true)]
#[ORM\JoinTable(name: 'gift_plan_main_products')]
#[ORM\ManyToMany(targetEntity: Product::class)]
protected $mainProducts;
```

For inherited fields that are mapped on a parent class and cannot be annotated directly on the local property, use `AsMcpInheritedColumn` on the entity class:

```php
#[AsMcpInheritedColumn(fieldName: 'id', exposed: true)]
#[AsMcpInheritedColumn(fieldName: 'locale', exposed: true)]
class ProductTranslation extends AbstractTranslation
{
}
```

This is useful when the mapped property comes from a parent class that cannot be modified directly, for example translation entities extending `Prezent\Doctrine\Translatable\Entity\AbstractTranslation`.

### Are the attributes mandatory?

Yes, for entities covered by the MCP exposure rule, the intent must be explicit. The platform's own entities already have the attributes in place, so you only add them to the entities and fields of your project, and change them where you want to deviate from the platform's defaults.

That means the code should clearly say:

- this entity is exposed or not exposed
- this field is exposed or not exposed

The goal is to avoid accidental exposure and to make the reviewed MCP surface obvious in code review.

## How this is enforced

The explicit configuration described above is enforced automatically by the custom PHPStan rule `McpEntityExposureAttributeRule`.

The rule checks ORM entities in the `App\\` and `Shopsys\\` namespaces and requires:

- `#[AsMcpTable(exposed: bool)]` on every checked Doctrine entity
- `#[AsMcpColumn(exposed: bool)]` on every mapped scalar field, embedded field, and relevant owning-side association (including a many-to-many one, which decides about its join table) of an exposed entity
- `#[AsMcpInheritedColumn(fieldName: '...', exposed: bool)]` for inherited mapped fields that need explicit MCP exposure on the entity class

## How SQL execution stays bounded

The `executeSql` tool does not run arbitrary SQL blindly.

MCP queries run against database views in a dedicated `mcp` schema. There is one view per exposed table, and it contains only the exposed columns, so hidden columns do not exist for MCP queries at all.
The MCP connection uses `search_path = mcp`, so unqualified table names in a query resolve to these views.

The views are recreated by `shopsys:migrations:migrate` in the migration transaction (before the migrations they are dropped, after the migrations and the schema check they are created again), so they always follow the current exposure attributes and database schema.
The `mcp` schema is owned by the application, it is dropped with everything in it on every migration (even when MCP is disabled), so do not create any other objects in it.
When your database already uses a schema named `mcp` for something else, choose another name for the views schema (and use it in the `search_path` of the MCP role as well):

```yaml
# config/packages/shopsys_mcp.yaml
shopsys_mcp:
    database:
        views_schema_name: mcp_views
```

While the migrations run, MCP queries that need the views wait for the lock timeout of the MCP connection and then fail with a message that the system is temporarily unavailable.

The views reflect the exposure attributes only after they are recreated, so recreate them manually when the attributes change without running migrations (for example during local development), or after importing a database dump, which does not contain the `mcp` schema:

```bash
php bin/console shopsys:mcp:database-views:recreate
```

On top of that, validation uses the [`ext-pg_query`](https://flow-php.com/documentation/components/extensions/pg-query-ext/) PHP extension built on [`libpg_query`](https://github.com/pganalyze/libpg_query), so SQL is parsed into a PostgreSQL AST and validated structurally.

In practice, this means:

- only a single read-only `SELECT` with a top-level `LIMIT` is allowed
- only allowlisted SQL constructs (joins, subqueries, CTEs, `CASE`, operators, grouping, window definitions and similar) can be used, anything else is rejected, including syntax added in future PostgreSQL versions
- only allowlisted functions and types (for example in type casts) can be used, the functions also in SQL standard syntax like `EXTRACT(YEAR FROM ...)`; the only exception is the `alias.function` notation, which PostgreSQL reads as a call of a built-in function with the whole row of a view when the view has no such column
- names of tables, columns, operators and collations must not be qualified with a schema or database, so a query cannot leave the `mcp` schema
- only exposed tables can be queried

The exposed schema used for validation is generated during cache warmup and stored as a JSON artifact at:

- `%kernel.cache_dir%/mcp-schema.json`

The artifact is used by:

- `getDatabaseTableNames`
- `getDatabaseSchema`
- SQL validation for `executeSql`

It can be also generated manually by running:

```bash
php bin/console shopsys:mcp:generate-schema
```

## Adding a write tool

The AI client cannot change data over SQL.
Each change it is allowed to make is a write tool, a method marked with the MCP SDK attribute `#[McpTool]` that changes the data through the usual facades, so the same business rules apply as in administration.
It is registered automatically like any other MCP tool, and the AI client gets its input schema generated from the method parameters.

```php
use Mcp\Capability\Attribute\McpTool;
use Mcp\Capability\Attribute\Schema;

class RenameBrandTool
{
    public function __construct(
        protected readonly BrandMcpFacade $brandMcpFacade,
    ) {
    }

    /**
     * @param array<string, string> $descriptions
     * @return array{brandId: int}
     */
    #[McpTool(name: 'renameBrand', description: 'Renames a brand and replaces its descriptions.')]
    public function renameBrand(
        #[Schema(minimum: 1)]
        int $brandId,
        #[Schema(minLength: 1, maxLength: 255)]
        string $name,
        #[Schema(type: 'object', description: 'Descriptions indexed by locale.', additionalProperties: ['type' => 'string'])]
        array $descriptions = [],
    ): array {
        return [
            'brandId' => $this->brandMcpFacade->rename($brandId, $name, $descriptions)->getId(),
        ];
    }
}
```

- The arguments are validated against the generated schema before the method runs, so put the input constraints into `#[Schema]`.
- Maps (arrays indexed by locale or domain ID) need `#[Schema(type: 'object', ...)]`, otherwise the AI client sees them as lists.
- Check the keys of such maps with `McpDomainInputValidator`, its error lists the existing locales or domain IDs, so the AI client can correct the input.
- When the input is valid but cannot be applied, throw `Mcp\Exception\ToolCallException`. Its message goes back to the AI client, so tell the client what to do instead.
- The returned array goes back to the AI client as well, typically with the ID of the changed entity.

### Changes that need approval

When a change must not be applied before an administrator sees it, the tool extends `AbstractMcpApprovableTool`.
Its MCP method collects the input into an arguments class and only stores it as a change request with `requestApproval()`:

```php
class EditBrandArguments
{
    public function __construct(
        public readonly int $brandId,
        public readonly string $name,
    ) {
    }
}
```

```php
/**
 * @extends \Shopsys\McpBundle\Component\WriteTool\AbstractMcpApprovableTool<\App\Mcp\EditBrandArguments>
 */
class EditBrandTool extends AbstractMcpApprovableTool
{
    public function __construct(
        protected readonly BrandMcpFacade $brandMcpFacade,
        protected readonly UrlGeneratorInterface $urlGenerator,
    ) {
    }

    /**
     * @return array{status: string, changeRequestId: int, message: string}
     */
    #[McpTool(name: 'editBrand', description: 'Renames a brand after the administrator approves it.')]
    public function editBrand(int $brandId, string $name): array
    {
        return $this->requestApproval(new EditBrandArguments(brandId: $brandId, name: $name));
    }

    public static function getToolName(): string
    {
        return 'editBrand';
    }

    /**
     * @param \App\Mcp\EditBrandArguments $arguments
     */
    public function previewChange(object $arguments): McpChange
    {
        $brand = $this->brandMcpFacade->getById($arguments->brandId);

        return new McpChange(
            'Brand #%id% "%name%"',
            ['%id%' => $brand->getId(), '%name%' => $brand->getName()],
            $this->urlGenerator->generate('admin_brand_edit', ['id' => $brand->getId()]),
        )
            ->addField('Name', $brand->getName(), $arguments->name);
    }

    /**
     * @param \App\Mcp\EditBrandArguments $arguments
     */
    public function apply(object $arguments): void
    {
        $this->brandMcpFacade->rename($arguments->brandId, $arguments->name);
    }
}
```

The arguments are stored as JSON together with the name of their class and are restored with the Symfony Serializer before `previewChange()` and `apply()`, so keep the arguments class a plain object whose constructor parameters match its public properties.
Renaming the arguments class or its properties makes the pending change requests fail on approval.

The change request belongs to the administrator who owns the MCP token.
`apply()` runs after the approval in a database transaction, and only when `previewChange()` still returns the same change, so the administrator never approves outdated data.
Therefore, build the change from the current data and the arguments only.
`addField()` skips a field whose value does not change, so you can add every field the input contains.
For a long text, describe only the changed part and pass the text around it as `contextBefore` and `contextAfter` of `addField()`.

`McpChange` names the changed entity and links its administration page, so the administrator can check its current state before the approval.
The subject and the field labels are translation messages with parameters, translated when the change is shown.
Do not translate them in the tool, the change would differ in another locale and could not be approved.
List the messages in a class implementing `TranslationContainerInterface` (see `BlogArticleChangeLabel`), so that the translation dump keeps them.

When `previewChange()` or `apply()` throws `ToolCallException` during the approval, the change can no longer be applied and the administrator can only discard it.
When the data only changed, the administrator can update the change request according to the current data and approve it again.

## Operational notes

- MCP access tokens are stored hashed in the database.
- Both manual and OAuth-issued tokens expire.
- Query limits and statement timeout are configured through bundle configuration.
- Public MCP entrypoints are rate-limited as baseline abuse protection. Dynamic client registration and token exchange are limited by client IP. MCP runtime requests always consume an IP-based limit and also consume a token-public-ID limit when the bearer token has the generated token shape.
- MCP requests, write tool calls and approvals of their changes are logged to the dedicated `mcp` Monolog channel.

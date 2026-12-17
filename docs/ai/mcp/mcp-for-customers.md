# MCP for customers

Customers can connect their AI assistants (MCP clients such as Claude or ChatGPT) to their customer account and shop by talking to them.
The assistant searches and compares products, fills the cart, manages product lists and checks orders and complaints.
It never creates an order or pays, it gives the customer a link to the cart instead.

This server is independent of the [MCP server for administrators](./mcp-server.md), it has its own endpoint, authorization, tools and settings.

[TOC]

## What it means in practice

For customers, it means:

- the assistant connects to the e-shop with the address `{domain URL}/customer-mcp`, e.g. `https://www.example.com/customer-mcp` or `https://www.example.com/sk/customer-mcp` on a domain with a path
- the customer logs in to the storefront and allows the access on a consent page, anonymous users get no access at all
- the assistant sees and does only what the customer can do in the storefront, including B2B roles and hidden prices
- connected assistants are listed in the customer account under **AI assistants**, where the customer can revoke their access

For administrators, it means:

- the server is disabled on every domain by default and a superadministrator enables it per domain in **Integrations > MCP for customers**
- every tool call is logged with the customer and the assistant, and tool calls are limited per customer

## Tools

Tools run the documents of the [frontend API](../../frontend-api/introduction-to-frontend-api.md) in the same request, so every rule of the frontend API applies to them as well (access rules, B2B roles, price visibility, rollback of a failed mutation).

| Tool                                                       | What it does                                                                     |
|------------------------------------------------------------|----------------------------------------------------------------------------------|
| `search_products`, `get_product`                           | searches products and returns product details with variants                      |
| `list_categories`, `get_category`, `list_brands`           | browses the catalog                                                              |
| `list_product_reviews`                                     | returns approved reviews of a product                                            |
| `get_transports_and_payments`, `list_stores`, `get_store`  | returns transports, payments and stores                                          |
| `search_articles`, `get_article`, `list_blog_articles`, `get_blog_article`, `get_shop_policies` | returns articles, blog articles and terms of the e-shop |
| `get_cart`, `add_to_cart`, `remove_from_cart`              | reads and changes the cart                                                       |
| `apply_promo_code`, `remove_promo_code`                    | applies and removes discount coupons and gift vouchers                           |
| `repeat_order`                                             | adds products of a previous order to the cart                                    |
| `get_product_lists`, `add_to_product_list`, `remove_from_product_list` | manages the wishlist and the product comparison                      |
| `create_product_review`, `ask_product_question`            | writes a review or asks a question in the name of the customer                   |
| `list_orders`, `get_order`, `list_complaints`              | returns orders and complaints of the customer, or of the whole company when the account may view them |
| `get_checkout_link`                                        | returns a login link that redirects to the cart, where the customer finishes the order |
| `get_complaint_link`                                       | returns a login link to the complaint form with the order item preselected       |

A complaint needs photos and a description from the customer, so the assistant does not create it, it only prepares the link to the form.

## How an assistant connects

The server follows the authorization of the [MCP specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization):

1. An unauthorized request to `/customer-mcp` returns HTTP 401 with the `resource_metadata` URL in the `WWW-Authenticate` header.
2. The assistant reads the protected resource metadata (`/.well-known/oauth-protected-resource/customer-mcp`) and the authorization server metadata (`/.well-known/oauth-authorization-server/customer-mcp`).
   On a domain with a path, the path is part of the suffix, e.g. `/.well-known/oauth-authorization-server/sk/customer-mcp`.
3. The assistant registers itself (`/customer-mcp/register`) and opens the consent page `/customer-mcp/authorize` in the browser (PKCE with `S256` is required).
4. The customer logs in if needed and allows the access. An administrator logged in as the customer cannot allow it.
5. The assistant exchanges the authorization code for tokens (`/customer-mcp/token`).

The access token is valid for 1 hour and the refresh token for 90 days. The refresh token is rotated, so it can be used only once.
A connection stops working when the customer revokes it, changes the password or when their roles change.

## Consent page and phishing

Anyone can register an assistant, with any name, so the name on the consent page is not verified.
Someone can register an assistant called e.g. "Shop Official Assistant" with their own redirect URI and send the customer a link to the consent page of the shop.
If the customer allows the access, the authorization code goes to that redirect URI.

For a remote redirect URI, the consent page therefore names its host in the main sentence and warns the customer to allow the access only if they started connecting the assistant themselves.
For a loopback redirect URI (`localhost`, `127.0.0.0/8`, `::1`), the page says the assistant runs on the customer's computer and shows no warning, because the code stays there.

The registration accepts any HTTPS redirect URI, so that every AI client can connect.
It rejects redirect URIs with user information, a fragment or characters that browsers read differently from the server (e.g. `\`), so that the host on the consent page is always the host the browser goes to.

## Limits and logging

Tool calls are limited per customer through all connected assistants, because assistants of many customers share a few IP addresses.
The limits are configured in `config/packages/rate_limiter.yaml`:

| Limiter                                     | Default            |
|---------------------------------------------|--------------------|
| `storefront_mcp_tool_call_per_minute`       | 60 calls a minute  |
| `storefront_mcp_tool_call_per_day`          | 1000 calls a day   |
| `storefront_mcp_write_tool_call_per_minute` | 20 calls a minute of tools that change data |

An exceeded limit is returned to the assistant as a tool error that says when to retry.

The token endpoint is limited per customer as well, by the `mcp_oauth_token` limiter, and answers HTTP 429 with `Retry-After` when the limit is exceeded.
The registration of an assistant (`/customer-mcp/register`) is not limited, it happens before the customer logs in, so there is no customer to limit yet.

Every tool call is logged to the `mcp` monolog channel with the customer, the domain, the connection and the name of the assistant.
Arguments are logged only by their names, because their values can contain personal data, e.g. the text of a review.

## Adding a tool in a project

A tool is a service implementing `StorefrontMcpToolInterface`, the services are registered automatically.
Most tools only run a GraphQL operation of the frontend API, so they extend `AbstractGraphqlStorefrontMcpTool`:

```php
namespace App\Model\Mcp\Tool;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListFlagsTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_flags';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns flags of products, e.g. sale or new.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListFlags.graphql';
    }
}
```

```graphql
query ListFlags {
    flags {
        uuid
        name
    }
}
```

The arguments of the tool are the variables of the operation, the input schema is derived from the GraphQL schema:

- a non-null variable without a default value is a required argument
- the description of an argument is taken from the argument or the input field the variable is passed to, override it in `getVariableDescriptions()` when it is missing or not clear for an assistant
- variables the assistant must not set, e.g. the name of the customer in a review or the identifier of the MCP connection that Luigi's Box counts as one visitor of the search, are returned by `getFixedVariables()` and left out of the input schema

To change an existing tool, extend its class, e.g. to return different fields from your own GraphQL document, and replace the original service with an alias in `config/services.yaml`:

```yaml
Shopsys\McpBundle\Model\Storefront\Tool\Product\SearchProductsTool:
    alias: App\Model\Mcp\Tool\SearchProductsTool
```

`StorefrontMcpToolsTest` validates the documents of all tools against the schema, so a change of the schema that breaks a tool fails the test instead of the tool.

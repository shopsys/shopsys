# Veverka

Veverka is the analytics application of Shopsys.
Shopsys Platform sends it the product searches and autocomplete queries of the storefront, so that search statistics (e.g. which phrases customers look for and which of them find nothing) can be built without slowing down the e-shop.

## Configuration

The integration is configured via ENV variables:

- `VEVERKA_URL` (string) – the URL of Veverka without any path, e.g. `https://veverka.shopsys.cloud`
- `VEVERKA_API_WRITE_TOKEN` (string) – the write token of the project stage (environment) registered in Veverka, provided by Shopsys

When either of them is empty, sending is disabled: no events are collected and nothing is sent.
This is the default state locally, in CI, and in projects without Veverka.

Set both variables per deployed environment in your CI variables; the token is a secret and must never be committed to the repository.
Reading the data needs another token, see [Reading the data over MCP](#reading-the-data-over-mcp).

## What is sent and when

One search event is created for each product search on the first page of the results without a filter, i.e. for each new search and each autocomplete query.
Further pages, "load more", and filtered listings do not create events.
Changing the sort order of the first page creates another event with the same session ID, so such repeated searches can be told apart when reading the data.

Each event contains:

- the type (`search` or `autocomplete`)
- the searched phrase, trimmed (at most 1000 characters)
- the number of found products
- the time of the search
- the domain ID and URL
- the session ID sent by the storefront, if any (a value longer than 64 characters is ignored)

The events of one request (at most 100, the rest is ignored) are collected and sent after the response is sent to the customer (`kernel.terminate`), limited to 0.5 seconds.
When Veverka is unavailable or rejects the events, the failure is only logged and the events are lost; the e-shop is never affected.
The failures are logged as errors to the `veverka` channel and the Monolog configuration of the project sends the same error to Sentry at most once per minute, so an outage of Veverka does not create a Sentry event for every search.

## Session ID

The storefront sends a random `sessionId` in the search input of product searches.
It groups the autocomplete queries with the search that follows, so that it is possible to tell which queries belong to one search.

The session ID lives only in the browser memory until the next full page load (client-side navigation keeps it).
When the search page itself is opened by a full page load, the storefront server generates the ID, because it sends the first search, and the browser continues with it.
It is not stored in cookies or any other storage and it is not linked to the customer.

## Reading the data over MCP

The [MCP server](../ai/mcp/mcp-server.md) can read the analytics data of the stage from Veverka with the tools `getVeverkaSchema` and `executeVeverkaSql`, so an AI client can answer questions about them, e.g. which phrases customers looked for last week and which of them found nothing.
The tools only pass the calls to the read API of Veverka, which validates the queries and limits them (by default one read-only query, at most 10 seconds, 1000 rows, about 1 MB of the result and 20,000 characters of SQL; `getVeverkaSchema` returns the current limits).
Veverka describes its tables itself, so when it starts offering more data (e.g. from connected marketing services), the AI client gets them without any change in the platform.

Reading needs another ENV variable:

- `VEVERKA_API_READ_TOKEN` (string) – the read token of the same stage, shown once by the administrator of Veverka on the page with the tokens of the stage

The read token and the write token (`VEVERKA_API_WRITE_TOKEN`) cannot replace each other.
When `VEVERKA_URL` or `VEVERKA_API_READ_TOKEN` is empty, the tools stay available but return a message that reading from Veverka is not configured.
An invalid token, an overloaded or unavailable Veverka, or an unexpected response is logged as an error to the `veverka` channel.
An invalid query is not, it is returned to the AI client to fix it and the MCP server logs it as a rejected tool call to the `mcp` channel.

## Customization

The rule deciding which searches create events is in `Shopsys\FrontendApiBundle\Model\Resolver\Products\Search\ProductSearchQuery::shouldCollectSearchEvent()`, the event itself is created in `collectSearchEvent()`.
The communication with Veverka is in the `Shopsys\FrameworkBundle\Component\Veverka` namespace, the MCP tools are in `Shopsys\McpBundle\Tool\Veverka`.

To try the integration locally, set `VEVERKA_URL`, `VEVERKA_API_WRITE_TOKEN` and `VEVERKA_API_READ_TOKEN` of a testing stage in your `app/.env.local`.

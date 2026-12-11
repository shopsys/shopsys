# Veverka

Veverka is the analytics application of Shopsys.
Shopsys Platform sends it the product searches and autocomplete queries of the storefront, so that search statistics (e.g. which phrases customers look for and which of them find nothing) can be built without slowing down the e-shop.

## Configuration

The integration is configured via ENV variables:

- `VEVERKA_URL` (string) – the URL of Veverka without any path, e.g. `https://veverka.shopsys.cloud`
- `VEVERKA_API_WRITE_TOKEN` (string) – the write token of the project stage (environment) registered in Veverka, provided by Shopsys

When either of them is empty, the integration is disabled: no events are collected and nothing is sent.
This is the default state locally, in CI, and in projects without Veverka.

Set both variables per deployed environment in your CI variables; the token is a secret and must never be committed to the repository.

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
It is not stored in cookies or any other storage and it is not linked to the customer.

## Customization

The rule deciding which searches create events is in `Shopsys\FrontendApiBundle\Model\Resolver\Products\Search\ProductSearchQuery::shouldCollectSearchEvent()`, the event itself is created in `collectSearchEvent()`.
The communication with Veverka is in the `Shopsys\FrameworkBundle\Component\Veverka` namespace.

To try the integration locally, set `VEVERKA_URL` and `VEVERKA_API_WRITE_TOKEN` of a testing stage in your `app/.env.local`.

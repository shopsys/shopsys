# Translations

Translating is a process of extracting locale-specific texts from your application and converting them into a target language.

We use standard [Symfony translation](https://symfony.com/doc/current/translation.html) so you can use all standard features.
In this article, we describe tools and recommendations for translations.

## Usage

1. Use a translator for your [translatable texts](#translatable-texts). Shopsys Platform implementation of a translator is [`Shopsys\FrameworkBundle\Component\Translation\Translator`]({{github.link}}/packages/framework/src/Component/Translation/Translator.php) class.
   You can find more in [Symfony translation documentation](https://symfony.com/doc/current/components/translation/usage.html).

1. Once you have translations in your code, you have to extract them by running `php phing translations-dump`.
   This command extracts the translatable texts into `*.po` translation files located in `translations/` directory.
   For more information about phing targets in general, see the [separate article](./console-commands-for-application-management-phing-targets.md).

1. Now you have to translate the newly extracted texts.
   The `*.po` files are text files so you can make translations in a text editor or you can use specialized software.
   It is a good practice to version the files along with source codes so they are a part of your project history.
   If you need more information about the `*.po` format, please read more in the [documentation](https://docs.transifex.com/formats/gettext).

1. Once you create new translations in the `*.po` files, the application will use these translations immediately.

## Message ID

The message ID is the string you put into translation function. In the case of `{{ 'Cart'|trans }}`, the message ID is `Cart`.

We use the original English form as the ID. So in the case of

```twig
{% trans with {'%price%': remainingPriceWithVat|price} %}
    You still have to purchase products for <strong> %price% </strong> for <strong> free </strong> shipping and payment.
{% endtrans %}
```

the message ID is `You still have to purchase products for <strong> %price% </strong> for <strong> free </strong> shipping and payment.`.

We replace multiple spaces in message ID to a single one. So in case of

```twig
{% trans %}
    Shipping and payment
    <strong>for free!</strong>
{% endtrans %}
```

the message ID is `Shipping and payment <strong>for free!</strong>`.

Never use variables in message IDs directly. Extractor is not able to guess what is in the variable. Use placeholders instead.

```diff
$translator->trans(
-    'Thanks to ' . $name
+    'Thanks to %name%',
+    ['%name%' => $name]
);
```

This results in message ID `Thanks to %name%` that can be translated even with different word order, for example, `%name%, danke!`.

### Context in message ID

The same English word can need different translations, e.g. `Order` is _"Objednávka"_ as a noun and _"Objednat"_ as a verb in Czech, and `Approved` is _"Schválená"_ for a review but _"Schválený"_ for an article.
In such cases, add a context in square brackets at the end of the message ID, e.g. `Order [verb]` or `Approved [review]`.
The context starts with a lowercase letter and contains only lowercase letters, digits, spaces and dashes, separated from the text by one space.

- name the usage or the owner in the context, not the language rule, e.g. `Expired [gift voucher]`, not `Expired [feminine]`
- always add the owner to status and state labels, because their form depends on the noun they describe
- you do not have to translate the message with context into every language;
  when a locale has no translation for `Approved [review]`, the translator uses the translation of `Approved` in the same locale, and English shows the text without the context
- when you split an existing message and the message without context stays in use, add translations of the new messages only for the languages where they differ;
  when no use of it remains, translate the new messages in every language

When you add a language that distinguishes forms the existing messages do not, split the affected messages in the code with a context and translate them in the new language only.
The other languages keep working thanks to the fallback.

In the `*.po` files, `php phing translations-dump` writes the context as a gettext `msgctxt` and lists the files that use the message as `#:` references, so translation tools like Poedit show both to the translator:

```po
#: templates/content/advancedSearch/advancedSearch.html.twig
msgctxt "verb"
msgid "Search"
msgstr "Vyhledat"
```

Files with the context inside `msgid` (`msgid "Search [verb]"`) still load the same way.

Translations also break when the code composes them from pieces, so:

- never compose a sentence from separately translated fragments, use one message with placeholders, e.g. `'%from% - %to% of %total%'|trans(…)` instead of `{{ from }} - {{ to }} {{ 'from'|trans }} {{ total }}`
- never pass a translated word into a placeholder of another message, the word cannot be declined to fit the sentence;
  e.g. the product mass action uses `Do you really want to hide %count% product?` and `Do you really want to display %count% product?` instead of `Do you really want to %action% %count% product?`
- use plural forms for counts instead of putting a number next to a translated noun

## Translatable texts

When `php phing translations-dump` command is run, texts are extracted from following places:

### PHP

```php
$this->translator->trans('Offer in feed');

// pluralization (replacement of transChoice)
$this->translator->trans('%count% product|%count% products', ['%count%' => $count]);

// shortcut for Translator::staticTrans()
t('Offer in feed');

// see Shopsys\FrameworkBundle\Component\Translation\ConstraintViolationExtractor
$executionContextInterface->addViolation('This message will be extracted into "validators" translation domain');

// see Shopsys\FrameworkBundle\Component\Translation\ConstraintMessageExtractor
new Constraint\Length(
    message: 'This message will be extracted into "validators" translation domain',
    minMessage: 'Actually, every option ending with "message" will be extracted',
);

// see Shopsys\FrameworkBundle\Component\Translation\ConstraintMessagePropertyExtractor
class MyConstraint extends \Symfony\Component\Validator\Constraint
{
    public $message = 'This value will be extracted.';
    public $otherMessage = 'This value will also be extracted.';
}
```

!!! note

    Write the plural forms without intervals and in the number the language needs, e.g. `%count% product|%count% products` in English and `%count% produkt|%count% produkty|%count% produktů` in Czech.
    Symfony picks the form by the plural rule of the locale, so a translation can have a different number of forms than the message ID.
    Use an explicit interval only when a value needs a different message, not just a different grammatical form, e.g. `{0}No products|%count% product|%count% products`.

### Twig

```twig
{{ 'Add another parameter'|trans }}

{% trans %}Add another parameter{% endtrans %}

{{ '%count% product|%count% products'|trans({ '%count%': count }) }}

{% trans with { '%count%': count } %}
    %count% product|%count% products
{% endtrans %}

{{ 'items added to <a href="/cart">cart</a>'|transHtml }}

```

`trans` is standard Symfony translation.
`transHtml` is our custom translation method that can be used only in Twig templates and is similar to filters `|trans|raw`.
The difference is that `transHtml` escape parameters to prevent XSS.

They are safe to use in a place where you need HTML in texts together with parameters that are taken from user input.

A usage for example:

```twig
{{ 'You have to <a href="%url%">choose</a> products'|transHtml({ '%url%': url('front_homepage') }) }}
```

!!! warning

    The message is not escaped, so if there is malicious code in `*.po` files, it will not be escaped.

### JavaScript

```js
import Translator from 'bazinga-translator';

Translator.trans('Please enter promo code.');

Translator.transChoice('{1}Load next item|]1,Inf[Load next items', loadNextCount);
```

JavaScript translations are extracted and translated during compilation of JavaScript.
The administration adds the whole catalogue to the translator as soon as its JavaScript bundle is evaluated, so the translations are available to any JavaScript that runs afterwards – for example already in `connect()` of a Stimulus controller.

## Possible ways of changing translations

- You want to keep the message ID same as the original English form
    - change the text in the code
    - run `php phing translations-dump`
    - translate text again in `*.po` file(s) for the other languages because the message ID changed
    - be careful, this is a [backward compatibility breaking change](../contributing/backward-compatibility-promise.md#translation-messages) because the original message ID does not exist anymore.
- You do not care about the consistency between message ID and the original English form
    - just change the translations in `*.po` file(s) for English and all the other languages

## Localized routes

On Shopsys Platform, you can translate URLs of your routes.
See ["Frontend routes" section in "How to Set Up Domains and Locales" article](./how-to-set-up-domains-and-locales.md#32-frontend-routes) for more information.
You can see the list of all translated URLs in administration page `admin/superadmin/urls/` (you must be logged in as a superadmin).

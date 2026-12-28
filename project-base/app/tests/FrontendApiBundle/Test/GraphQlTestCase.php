<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Test;

use App\DataFixtures\Demo\CurrencyDataFixture;
use App\DataFixtures\Demo\VatDataFixture;
use Nette\Utils\Json;
use Override;
use RuntimeException;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Money\Money;
use Shopsys\FrameworkBundle\Component\UploadedFile\UploadedFileFacade;
use Shopsys\FrameworkBundle\Model\Pricing\BasePriceCalculation;
use Shopsys\FrameworkBundle\Model\Pricing\Currency\Currency;
use Shopsys\FrameworkBundle\Model\Pricing\PriceConverter;
use Shopsys\FrameworkBundle\Model\Pricing\PriceInterface;
use Shopsys\FrameworkBundle\Model\Pricing\PricingSetting;
use Shopsys\FrameworkBundle\Model\Pricing\Vat\Vat;
use Shopsys\FrontendApiBundle\Component\Price\MoneyFormatterHelper;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\Response;
use Tests\App\Test\ApplicationTestCase;

abstract class GraphQlTestCase extends ApplicationTestCase
{
    protected string $currentBaseDomainUrl;

    /**
     * @inject
     */
    protected BasePriceCalculation $basePriceCalculation;

    /**
     * @inject
     */
    protected PriceConverter $priceConverter;

    /**
     * @inject
     */
    protected MoneyFormatterHelper $moneyFormatterHelper;

    /**
     * @inject
     */
    protected PricingSetting $pricingSetting;

    /**
     * @inject
     */
    protected UploadedFileFacade $uploadedFileFacade;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->configureCurrentClient(null, null, ['CONTENT_TYPE' => 'application/graphql']);

        $this->currentBaseDomainUrl = $this->domain->getCurrentDomainConfig()->getBaseUrl();
    }

    protected function assertQueryWithExpectedJson(
        string $query,
        string $jsonExpected,
        string $jsonVariables = '{}',
    ): void {
        $this->assertQueryWithExpectedArray(
            $query,
            Json::decode($jsonExpected, true),
            Json::decode($jsonVariables, true),
        );
    }

    protected function assertQueryWithExpectedArray(string $query, array $expected, array $variables = []): void
    {
        $response = $this->getResponseForQuery($query, $variables);

        $this->assertSame(200, $response->getStatusCode());

        $result = $response->getContent();
        $this->assertEquals($expected, Json::decode($result, true), $result);
    }

    /**
     * @template TReturn
     * @param callable(): TReturn $callback
     * @param callable(): void|null $finallyCallback
     * @return TReturn
     */
    protected function withIsolatedClient(callable $callback, ?callable $finallyCallback = null): mixed
    {
        $originalClient = self::$client;
        $isolatedClient = $this->createNewClient();
        self::$client = $isolatedClient;

        try {
            return $callback();
        } finally {
            if ($finallyCallback !== null) {
                $finallyCallback();
            }

            if ($isolatedClient !== $originalClient) {
                $isolatedClient->enableReboot();
                $isolatedClient->getKernel()->shutdown();
            }

            self::$client = $originalClient;
        }
    }

    protected function getResponseContentForQuery(string $query, array $variables = []): array
    {
        $content = $this->getResponseForQuery($query, $variables)->getContent();

        return Json::decode($content, true);
    }

    private function getResponseForQuery(string $query, array $variables): Response
    {
        $path = $this->getLocalizedPathOnFirstDomainByRouteName('overblog_graphql_endpoint');

        self::$client->post(
            $path,
            [
                'query' => $query,
                'variables' => Json::encode($variables),
            ],
        );

        return self::$client->getResponse();
    }

    /**
     * @param array<string, mixed> $variables
     * @param array<int, string> $filePaths
     * @param array<int, string[]> $filePathsVariablesMap
     * @param array<int, string> $originalFilenames
     * @return array<string, mixed>
     */
    protected function getResponseContentForGql(
        string $pathToFile,
        array $variables = [],
        array $filePaths = [],
        array $filePathsVariablesMap = [],
        array $originalFilenames = [],
    ): array {
        $path = $this->getLocalizedPathOnFirstDomainByRouteName('overblog_graphql_endpoint');

        if (count($filePaths) > 0) {
            $parameters = [
                'operations' => json_encode([
                    'variables' => $variables,
                    'query' => file_get_contents($pathToFile),
                ]),
                'map' => json_encode($filePathsVariablesMap),
            ];

            self::$client->request(
                'POST',
                $path,
                $parameters,
                $this->createUploadedFiles($filePaths, $originalFilenames),
                ['CONTENT_TYPE' => 'multipart/form-data'],
            );
        } else {
            self::$client->request(
                'POST',
                $path,
                content: json_encode([
                    'query' => file_get_contents($pathToFile),
                    'variables' => $variables, JSON_THROW_ON_ERROR,
                ], JSON_THROW_ON_ERROR),
            );
        }

        if (self::$client->getResponse()->getStatusCode() === 500) {
            throw new RuntimeException(self::$client->getResponse()->getContent());
        }

        return json_decode(self::$client->getResponse()->getContent(), true, 512, JSON_THROW_ON_ERROR);
    }

    protected function getLocaleForFirstDomain(): string
    {
        return $this->domain->getDomainConfigById(Domain::FIRST_DOMAIN_ID)->getLocale();
    }

    protected function getFullUrlPath(string $uri): string
    {
        return $this->domain->getCurrentDomainConfig()->getUrl() . $uri;
    }

    protected function getBaseUrlPath(string $uri): string
    {
        return $this->domain->getCurrentDomainConfig()->getBaseUrl() . $uri;
    }

    protected function getErrorsFromResponse(array $response): array
    {
        return $response['errors'];
    }

    protected function getErrorsExtensionValidationFromResponse(array $response): array
    {
        return $this->getErrorsFromResponse($response)[0]['extensions']['validation'];
    }

    protected function getResponseDataForGraphQlType(array $response, string $graphQlType): array|bool
    {
        if (!array_key_exists('data', $response)) {
            $this->fail('Invalid GraphQL response: ' . Json::encode($response));
        }

        if (array_key_exists('errors', $response)) {
            $this->fail('GraphQL response contains errors: ' . Json::encode($response));
        }

        if ($response['data'][$graphQlType] === null) {
            $this->fail(
                "Query returned null. If it's an expected state, don't use `getResponseDataForGraphQlType` method for parsing response",
            );
        }

        return $response['data'][$graphQlType];
    }

    protected function assertResponseContainsArrayOfDataForGraphQlType(array $response, string $graphQlType): void
    {
        $this->assertArrayHasKey('data', $response);
        $this->assertArrayHasKey($graphQlType, $response['data']);
        $this->assertIsArray($response['data'][$graphQlType]);
    }

    protected function assertResponseContainsArrayOfErrors(array $response): void
    {
        $this->assertArrayHasKey('errors', $response);
        $this->assertIsArray($response['errors']);
    }

    protected function assertResponseContainsArrayOfWarnings(array $response): void
    {
        $this->assertArrayHasKey('extensions', $response);
        $this->assertArrayHasKey('warnings', $response['extensions']);
        $this->assertIsArray($response['extensions']['warnings']);
    }

    public function getWarningsFromResponse(array $response): array
    {
        return $response['extensions']['warnings'];
    }

    protected function assertResponseContainsArrayOfExtensionValidationErrors(array $response): void
    {
        $this->assertResponseContainsArrayOfErrors($response);
        $errors = $this->getErrorsFromResponse($response);

        $this->assertArrayHasKey(0, $errors);
        $this->assertArrayHasKey('extensions', $errors[0]);
        $this->assertArrayHasKey('validation', $errors[0]['extensions']);
        $this->assertIsArray($errors[0]['extensions']['validation']);
    }

    private function getConvertedPriceToDomainDefaultCurrency(
        string $priceWithoutVat,
        Vat $vat,
        int $quantity = 1,
    ): PriceInterface {
        $domainId = $this->domain->getId();
        $currency = $this->currencyFacade->getDomainDefaultCurrencyByDomainId($domainId);
        $currencyCzk = $this->getReference(CurrencyDataFixture::CURRENCY_CZK, Currency::class);

        $basePrice = $this->basePriceCalculation->calculateRoundedBasePrice(
            $this->priceConverter->convertPriceWithoutVatToDomainDefaultCurrencyPrice(
                Money::create($priceWithoutVat),
                $currencyCzk,
                $domainId,
            ),
            PricingSetting::PRICE_TYPE_WITHOUT_VAT,
            $vat,
            $currency->getRoundingType(),
            $currency->getRoundingPlacesPriceWithoutVat(),
        );

        $basePrice = $basePrice->multiply($quantity);

        if ($this->pricingSetting->getInputPriceType() === PricingSetting::PRICE_TYPE_WITHOUT_VAT) {
            return $basePrice;
        }

        return $this->basePriceCalculation->calculateRoundedBasePrice(
            $basePrice->getPriceWithVat(),
            PricingSetting::PRICE_TYPE_WITH_VAT,
            $vat,
            $currency->getRoundingType(),
            $currency->getRoundingPlacesPriceWithoutVat(),
        );
    }

    protected function getSerializedPriceConvertedToDomainDefaultCurrency(
        string $priceWithoutVat,
        Vat $vat,
        int $quantity = 1,
    ): array {
        $price = $this->getConvertedPriceToDomainDefaultCurrency($priceWithoutVat, $vat, $quantity);

        return [
            'priceWithVat' => $this->moneyFormatterHelper->formatWithMaxFractionDigits($price->getPriceWithVat()),
            'priceWithoutVat' => $this->moneyFormatterHelper->formatWithMaxFractionDigits($price->getPriceWithoutVat()),
            'vatAmount' => $this->moneyFormatterHelper->formatWithMaxFractionDigits($price->getVatAmount()),
        ];
    }

    protected function getMutationPriceConvertedToDomainDefaultCurrency(
        string $priceWithoutVat,
        Vat $vat,
        int $quantity = 1,
    ): string {
        $price = $this->getConvertedPriceToDomainDefaultCurrency($priceWithoutVat, $vat, $quantity);

        return '{
            priceWithVat: "' . $this->moneyFormatterHelper->formatWithMaxFractionDigits($price->getPriceWithVat()) . '",
            priceWithoutVat: "' . $this->moneyFormatterHelper->formatWithMaxFractionDigits($price->getPriceWithoutVat()) . '",
            vatAmount: "' . $this->moneyFormatterHelper->formatWithMaxFractionDigits($price->getVatAmount()) . '"
        }';
    }

    protected function getFormattedMoneyAmountConvertedToDomainDefaultCurrency(string $price): string
    {
        $currencyCzk = $this->getReference(CurrencyDataFixture::CURRENCY_CZK, Currency::class);
        $vatHigh = $this->getReferenceForDomain(VatDataFixture::VAT_HIGH, Domain::FIRST_DOMAIN_ID, Vat::class);

        $money = $this->priceConverter->convertPriceToInputPriceInDomainDefaultCurrency(
            Money::create($price),
            $currencyCzk,
            $vatHigh->getPercent(),
            Domain::FIRST_DOMAIN_ID,
        );

        return $this->moneyFormatterHelper->formatWithMaxFractionDigits($money);
    }

    protected function getFormattedMoneyAmountWithVatConvertedToDomainDefaultCurrency(string $price): string
    {
        $currencyCzk = $this->getReference(CurrencyDataFixture::CURRENCY_CZK, Currency::class);
        $money = $this->priceConverter->convertPriceWithVatToDomainDefaultCurrencyPrice(
            Money::create($price),
            $currencyCzk,
            Domain::FIRST_DOMAIN_ID,
        );

        return $this->moneyFormatterHelper->formatWithMaxFractionDigits($money);
    }

    protected function getFormattedMoneyAmountWithoutVatConvertedToDomainDefaultCurrency(string $price): string
    {
        $currencyCzk = $this->getReference(CurrencyDataFixture::CURRENCY_CZK, Currency::class);
        $money = $this->priceConverter->convertPriceWithoutVatToDomainDefaultCurrencyPrice(
            Money::create($price),
            $currencyCzk,
            Domain::FIRST_DOMAIN_ID,
        );

        return $this->moneyFormatterHelper->formatWithMaxFractionDigits($money);
    }

    /**
     * Compare the expected array while ignoring the order of the elements
     */
    public function assertArrayElements(array $expectedArray, array $actualArray): void
    {
        $this->assertSameSize($expectedArray, $actualArray);

        foreach ($expectedArray as $expectedItem) {
            $this->assertContains($expectedItem, $actualArray);
        }
    }

    /**
     * @param array<int, string> $filePaths
     * @param array<int, string> $originalFilenames
     * @return array<int, \Symfony\Component\HttpFoundation\File\UploadedFile>
     */
    private function createUploadedFiles(array $filePaths, array $originalFilenames): array
    {
        $uploadedFiles = [];

        foreach ($filePaths as $key => $fileName) {
            $tmpFile = tempnam(sys_get_temp_dir(), 'gql_test_');
            copy($fileName, $tmpFile);
            $uploadedFiles[$key] = new UploadedFile($tmpFile, $originalFilenames[$key] ?? basename($fileName));
        }

        return $uploadedFiles;
    }

    protected function resolveReferenceDataAccessors(array $data): array
    {
        array_walk_recursive($data, function (&$value): void {
            if ($value instanceof ReferenceDataAccessor) {
                $refName = $value->reference;
                $domainId = $value->domainId;
                $callback = $value->callback;

                $entity = $domainId ? $this->getReferenceForDomain($refName, $domainId) : $this->getReference($refName);

                $value = $callback($entity);
            }
        });

        return $data;
    }

    protected function assertAccessDeniedError(array $response): void
    {
        $this->assertResponseContainsArrayOfErrors($response);
        $errors = $this->getErrorsFromResponse($response);

        $this->assertSame('access-denied', $errors[0]['extensions']['userCode']);
        $this->assertSame(403, $errors[0]['extensions']['code']);
    }

    protected function assertUserError(
        array $response,
        string $expectedErrorUserCode,
        ?int $expectedErrorCode = null,
    ): void {
        $this->assertResponseContainsArrayOfErrors($response);
        $errors = $this->getErrorsFromResponse($response);
        $this->assertCount(1, $errors);
        $this->assertArrayHasKey(0, $errors);
        $this->assertArrayHasKey('extensions', $errors[0]);
        $extensions = $errors[0]['extensions'];
        $this->assertArrayHasKey('userCode', $extensions);

        $this->assertSame(
            $expectedErrorUserCode,
            $extensions['userCode'],
        );

        if ($expectedErrorCode === null) {
            return;
        }

        $this->assertArrayHasKey('code', $extensions);
        $this->assertSame(
            $expectedErrorCode,
            $extensions['code'],
        );
    }

    protected function getFilesByEntity(object $entity): array
    {
        $files = $this->uploadedFileFacade->getUploadedFilesByEntity($entity);

        $filesData = [];

        foreach ($files as $file) {
            $filesData[] = [
                'anchorText' => $file->getTranslatedName($this->domain->getLocale()) ?? $file->getName(),
                'url' => $this->uploadedFileFacade->getUploadedFileUrl($this->domain->getCurrentDomainConfig(), $file),
                'viewUrl' => $this->uploadedFileFacade->isUploadedFileViewableInBrowser($file)
                    ? $this->uploadedFileFacade->getUploadedFileViewUrl($this->domain->getCurrentDomainConfig(), $file)
                    : null,
                'filesize' => $this->uploadedFileFacade->getUploadedFileFilesize($file),
                'extension' => $file->getExtension(),
            ];
        }

        return $filesData;
    }

    /**
     * @param string[] $excludedFields
     * @return string[]
     */
    protected function getFieldNamesForType(string $graphQlType, array $excludedFields = []): array
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/_graphql/introspectionQuery.graphql', [
            'name' => $graphQlType,
        ]);
        $data = $this->getResponseDataForGraphQlType($response, '__type');

        $fields = array_map(static fn (array $field) => $field['name'], $data['fields']);

        return array_values(array_diff($fields, $excludedFields));
    }
}

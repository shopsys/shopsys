<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\PersonalData;

use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\PersonalData\PersonalDataAccessRequest;
use Shopsys\FrameworkBundle\Model\PersonalData\PersonalDataAccessRequestFacade;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class PersonalDataMutationTest extends GraphQlTestCase
{
    private const string EMAIL = 'no-reply@shopsys.com';
    private const string EMAIL_WITHOUT_EXPORT_REQUEST = 'without-export-request@shopsys.com';

    /**
     * @inject
     */
    private PersonalDataAccessRequestFacade $personalDataAccessRequestFacade;

    public function testPersonalDataAccessRequestForExport(): void
    {
        $query = $this->getQuery(PersonalDataAccessRequest::TYPE_EXPORT);

        $this->assertQueryWithExpectedJson($query, $this->getExpectedResponseJson());
    }

    public function testPersonalDataAccessRequestForDisplay(): void
    {
        $query = $this->getQuery(PersonalDataAccessRequest::TYPE_DISPLAY);

        $this->assertQueryWithExpectedJson($query, $this->getExpectedResponseJson());
    }

    public function testPersonalDataAccessRequestForDisplayPreparesExportOfTheSameData(): void
    {
        $this->assertNull($this->findNewestExportRequest());

        $response = $this->getResponseContentForQuery(
            $this->getQuery(PersonalDataAccessRequest::TYPE_DISPLAY, self::EMAIL_WITHOUT_EXPORT_REQUEST),
        );

        $this->assertArrayNotHasKey('errors', $response);
        $this->assertNotNull($this->findNewestExportRequest());
    }

    public function testPersonalDataAccessRequestForNonExistingType(): void
    {
        $query = $this->getQuery('wrongType');
        $response = $this->getResponseContentForQuery($query);

        $this->assertArrayHasKey('errors', $response);
    }

    private function findNewestExportRequest(): ?PersonalDataAccessRequest
    {
        return $this->personalDataAccessRequestFacade->findNewestExportRequestByEmailAndDomainId(
            self::EMAIL_WITHOUT_EXPORT_REQUEST,
            $this->domain->getId(),
        );
    }

    private function getLink(string $routeName): string
    {
        return $this->getLocalizedPathOnFirstDomainByRouteName($routeName, pathType: UrlGeneratorInterface::ABSOLUTE_PATH);
    }

    private function getExpectedResponseJson(): string
    {
        return '{
            "data": {
                "RequestPersonalDataAccess": {
                    "displaySiteContent": "' . t('By entering an email below, you can view your personal information that we register in our online store. An email with a link will be sent to you after entering your email address, to verify your identity. Clicking on the link will take you to a page listing all the personal details we have connected to your email address.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->getFirstDomainLocale()) . '",
                    "displaySiteSlug": "' . $this->getLink('front_personal_data') . '",
                    "exportSiteContent": "' . t('By entering an email below, you can download your personal and other information (for example, order history) from our online store. An email with a link will be sent to you after entering your email address, to verify your identity. Clicking on the link will take you to a page where you’ll be able to download these informations in readable format - it will be the data registered to given email address on this online store domain.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->getFirstDomainLocale()) . '",
                    "exportSiteSlug": "' . $this->getLink('front_personal_data_export') . '"
                }
            }
        }';
    }

    private function getQuery(string $type, string $email = self::EMAIL): string
    {
        return '
            mutation {
                RequestPersonalDataAccess(input: { email:"' . $email . '", type: ' . $type . ' }) {
                    displaySiteContent
                    displaySiteSlug
                    exportSiteContent
                    exportSiteSlug
                }
            }
        ';
    }
}

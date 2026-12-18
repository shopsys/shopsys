<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\PersonalData;

use Shopsys\FrameworkBundle\Model\PersonalData\PersonalDataAccessRequest;
use Shopsys\FrameworkBundle\Model\PersonalData\PersonalDataAccessRequestData;
use Shopsys\FrameworkBundle\Model\PersonalData\PersonalDataAccessRequestDataFactory;
use Shopsys\FrameworkBundle\Model\PersonalData\PersonalDataAccessRequestFacade;
use Symfony\Component\Clock\Test\ClockSensitiveTrait;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class AccessPersonalDataTest extends GraphQlTestCase
{
    use ClockSensitiveTrait;

    private const string EMAIL = 'no-reply@shopsys.com';
    private const string EMAIL_WITHOUT_EXPORT_REQUEST = 'without-export-request@shopsys.com';

    /**
     * @inject
     */
    private PersonalDataAccessRequestDataFactory $personalDataAccessRequestDataFactory;

    /**
     * @inject
     */
    private PersonalDataAccessRequestFacade $personalDataAccessRequestFacade;

    public function testAccessPersonalData(): void
    {
        $personalDataDisplayRequest = $this->createPersonalDataAccessRequest(
            $this->personalDataAccessRequestDataFactory->createForDisplay(),
            self::EMAIL,
        );
        $personalDataExportRequest = $this->createPersonalDataAccessRequest(
            $this->personalDataAccessRequestDataFactory->createForExport(),
            self::EMAIL,
        );

        $query = '
            query accessPersonalData {
                accessPersonalData(hash: "' . $personalDataDisplayRequest->getHash() . '") {
                    orders {
                        uuid
                    }
                    customerUser {
                        firstName
                        lastName
                        email
                    }
                    newsletterSubscriber {
                        email
                    }
                    exportLink
                }
            }
        ';

        $response = $this->getResponseContentForQuery($query);
        $accessPersonalDataData = $response['data']['accessPersonalData'];

        $this->assertCount(17, $accessPersonalDataData['orders']);

        $expectedCustomerUser = [
            'firstName' => 'Jaromír',
            'lastName' => 'Jágr',
            'email' => self::EMAIL,
        ];

        $this->assertSame($expectedCustomerUser, $accessPersonalDataData['customerUser']);

        $expectedNewsletterSubscriber = [
            'email' => self::EMAIL,
        ];

        $this->assertSame($expectedNewsletterSubscriber, $accessPersonalDataData['newsletterSubscriber']);

        $this->assertStringEndsWith(
            '/personal-overview-export/xml/' . $personalDataExportRequest->getHash(),
            $accessPersonalDataData['exportLink'],
        );
    }

    public function testAccessPersonalDataWithoutExportRequestIsDenied(): void
    {
        $personalDataDisplayRequest = $this->createPersonalDataAccessRequest(
            $this->personalDataAccessRequestDataFactory->createForDisplay(),
            self::EMAIL_WITHOUT_EXPORT_REQUEST,
        );

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AccessPersonalDataExportLinkQuery.graphql', [
            'hash' => $personalDataDisplayRequest->getHash(),
        ]);

        $this->assertUserError($response, 'personal-data-hash-invalid');
    }

    public function testAccessPersonalDataWithExpiredExportRequestIsDenied(): void
    {
        $this->createPersonalDataAccessRequest(
            $this->personalDataAccessRequestDataFactory->createForExport(),
            self::EMAIL_WITHOUT_EXPORT_REQUEST,
        );
        static::mockTime('+2 days');
        $personalDataDisplayRequest = $this->createPersonalDataAccessRequest(
            $this->personalDataAccessRequestDataFactory->createForDisplay(),
            self::EMAIL_WITHOUT_EXPORT_REQUEST,
        );

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AccessPersonalDataExportLinkQuery.graphql', [
            'hash' => $personalDataDisplayRequest->getHash(),
        ]);

        $this->assertUserError($response, 'personal-data-hash-invalid');
    }

    private function createPersonalDataAccessRequest(
        PersonalDataAccessRequestData $personalDataAccessRequestData,
        string $email,
    ): PersonalDataAccessRequest {
        $personalDataAccessRequestData->email = $email;

        return $this->personalDataAccessRequestFacade->createPersonalDataAccessRequest(
            $personalDataAccessRequestData,
            $this->domain->getId(),
        );
    }
}

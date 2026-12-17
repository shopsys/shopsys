<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Error\Exception;

use Exception;

/**
 * The message never contains secrets or internal details, so it can be shown to the client (e.g. an AI client of the MCP server), similarly to UserError in GraphQL
 */
abstract class ClientSafeException extends Exception
{
}

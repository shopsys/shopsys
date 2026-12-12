<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka\Exception;

use Exception;

/**
 * The message never contains the API token, so it can be shown to whoever reads the data (e.g. an AI assistant using the MCP server)
 */
class VeverkaReadException extends Exception
{
}

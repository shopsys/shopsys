<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Routing;

class McpRouteName
{
    public const string ADMIN_MCP_ROUTE_NAME_PREFIX = 'admin_superadmin_mcp_';
    public const string ADMIN_MCP_OAUTH_AUTHORIZE = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'oauth_authorize';
    public const string ADMIN_MCP_TOKEN = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'token';
    public const string ADMIN_MCP_TOKEN_MANUAL = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'manual_token';
    public const string ADMIN_MCP_TOKEN_REVOKE = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'token_revoke';
    public const string ADMIN_MCP_CHANGE_REQUEST_LIST = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'change_request_list';
    public const string ADMIN_MCP_CHANGE_REQUEST_APPROVE = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'change_request_approve';
    public const string ADMIN_MCP_CHANGE_REQUEST_DISCARD = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'change_request_discard';
    public const string ADMIN_MCP_CHANGE_REQUEST_REFRESH = self::ADMIN_MCP_ROUTE_NAME_PREFIX . 'change_request_refresh';
    public const string ADMIN_STOREFRONT_MCP_SETTING = 'admin_superadmin_storefront_mcp_setting';
    public const string MCP_ENDPOINT = '_mcp_endpoint';
    public const string MCP_OAUTH_METADATA = 'mcp_oauth_metadata';
    public const string MCP_OAUTH_REGISTER = 'mcp_oauth_register';
    public const string MCP_OAUTH_TOKEN = 'mcp_oauth_token';
    public const string STOREFRONT_MCP_ENDPOINT = 'storefront_mcp_endpoint';
    public const string STOREFRONT_MCP_OAUTH_AUTHORIZATION_SERVER_METADATA = 'storefront_mcp_oauth_authorization_server_metadata';
    public const string STOREFRONT_MCP_OAUTH_PROTECTED_RESOURCE_METADATA = 'storefront_mcp_oauth_protected_resource_metadata';
    public const string STOREFRONT_MCP_OAUTH_REGISTER = 'storefront_mcp_oauth_register';
    public const string STOREFRONT_MCP_OAUTH_TOKEN = 'storefront_mcp_oauth_token';
}

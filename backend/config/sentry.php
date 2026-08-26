<?php

return [
    'dsn' => env('SENTRY_LARAVEL_DSN', env('SENTRY_DSN')),
    'environment' => env('APP_ENV'),
    'release' => null,
    'breadcrumbs' => [
        'logs' => true,
        'sql_queries' => true,
        'sql_bindings' => true,
        'queue_info' => true,
        'command_info' => true,
        'http_client_requests' => true,
    ],
    'tracing' => [
        'enabled' => (bool) env('SENTRY_TRACING_ENABLED', false),
        'routes' => [
            'enable' => true,
        ],
    ],
];

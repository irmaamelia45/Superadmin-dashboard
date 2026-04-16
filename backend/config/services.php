<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'marketing' => [
        'base_url' => env('MARKETING_API_BASE_URL', 'http://127.0.0.1:8001'),
        'token' => env('MARKETING_API_TOKEN'),
        'stats_endpoint' => env('MARKETING_STATS_ENDPOINT', '/api/superadmin/stats'),
        'create_admin_endpoint' => env('MARKETING_CREATE_ADMIN_ENDPOINT', '/api/superadmin/admins'),
    ],

    'internal' => [
        'base_url' => env('INTERNAL_API_BASE_URL', 'http://127.0.0.1:8002'),
        'token' => env('INTERNAL_API_TOKEN'),
        'stats_endpoint' => env('INTERNAL_STATS_ENDPOINT', '/api/superadmin/stats'),
        'create_admin_endpoint' => env('INTERNAL_CREATE_ADMIN_ENDPOINT', '/api/superadmin/admins'),
    ],

];

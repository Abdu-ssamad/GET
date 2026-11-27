<?php

return [
    // Only our API is callable from the browser.
    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    // The Vite dev server. Add your production frontend URL here later.
    'allowed_origins' => ['http://localhost:5173'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // We authenticate with a Bearer token in the Authorization header (not cookies),
    // so browser credentials are not needed.
    'supports_credentials' => false,
];

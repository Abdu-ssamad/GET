<?php

// Single source of truth for the school week.
// Every schedule rule in the backend reads these values — never hardcode them elsewhere.
return [
    'day_start'    => '08:00',
    'day_end'      => '18:00',
    'break_start'  => '12:00',
    'break_end'    => '14:00',
    'days'         => [1, 2, 3, 4, 5, 6], // Monday..Saturday
    'min_duration' => 1,
    'max_duration' => 4,
];

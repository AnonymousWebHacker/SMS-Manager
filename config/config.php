<?php

// Server-side allowlist only. No recipient is authorized out of the box.
return ['test_numbers' => array_values(array_filter(array_map('trim', explode(',', (string) env('SMS_MANAGER_TEST_NUMBERS', '')))))];

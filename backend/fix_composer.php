<?php
$file = 'vendor/composer/installed.json';
if (!file_exists($file)) die("No file");
$json = json_decode(file_get_contents($file), true);
$json['packages'] = array_filter($json['packages'], function($p) { return $p['name'] !== 'sentry/sentry-laravel'; });
$json['packages'] = array_values($json['packages']);
file_put_contents($file, json_encode($json, JSON_PRETTY_PRINT));
echo "Fixed!";

<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$user = App\Models\User::where('email', 'dinda@gmail.com')->first();
echo json_encode($user->getAllPermissions()->pluck('name'));

<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
Auth::login(App\Models\User::first());
$req = Illuminate\Http\Request::create('/api/attendance/clock-out', 'POST');
$req->setUserResolver(fn() => App\Models\User::first());
echo app(App\Http\Controllers\Api\AttendanceController::class)->clockOut($req)->getContent();

<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$user = App\Models\User::where('email', 'dinda@example.com')->first();
$req = Illuminate\Http\Request::create('/api/attendance/clock-out', 'POST');
$req->headers->set('Accept', 'application/json');
$req->setUserResolver(function() use ($user) { return $user; });

$res = app()->handle($req);
echo "STATUS: " . $res->getStatusCode() . "\n";
echo "BODY: " . $res->getContent() . "\n";

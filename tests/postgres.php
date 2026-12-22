<?php

use Illuminate\Database\PostgresConnection;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../../InvoiceShelf/vendor/autoload.php';
$db = new PostgresConnection(fn () => throw new LogicException);
$db->useDefaultSchemaGrammar();
Schema::swap($db->getSchemaBuilder());
DB::swap($db);
$files = glob(__DIR__.'/../database/migrations/*.php');
foreach (['up', 'down'] as $method) {
    $ddl[$method] = [];
    foreach ($method === 'up' ? $files : array_reverse($files) as $file) {
        $m = require $file;
        array_push($ddl[$method], ...array_column($db->pretend(fn () => $m->$method()), 'query'));
    }
}
echo json_encode($ddl, JSON_THROW_ON_ERROR);

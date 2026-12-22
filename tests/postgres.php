<?php

use Illuminate\Database\PostgresConnection;
use Illuminate\Support\Facades\Schema;

require __DIR__.'/../../InvoiceShelf/vendor/autoload.php';
$db = new PostgresConnection(fn () => throw new LogicException);
$db->useDefaultSchemaGrammar();
Schema::swap($db->getSchemaBuilder());
$m = require glob(__DIR__.'/../database/migrations/*.php')[0];
foreach (['up', 'down'] as $method) {
    $ddl[$method] = array_column($db->pretend(fn () => $m->$method()), 'query');
}
echo json_encode($ddl, JSON_THROW_ON_ERROR);

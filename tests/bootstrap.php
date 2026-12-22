<?php

use Illuminate\Config\Repository;
use Illuminate\Database\Capsule\Manager;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Facade;

$loader = require __DIR__.'/../../InvoiceShelf/vendor/autoload.php';
$loader->addPsr4('Modules\\SmsManager\\', dirname(__DIR__).'/app');
function check(bool $value, string $name): void
{
    if (! $value) {
        throw new Exception($name);
    }
    echo "OK $name\n";
}
$app = new Application(dirname(__DIR__));
Facade::setFacadeApplication($app);
$app->instance('files', new Filesystem);
$app->instance('config', new Repository(['view' => ['paths' => []], 'modules' => ['paths' => ['generator' => ['config' => ['path' => 'config'], 'lang' => ['path' => 'lang'], 'views' => ['path' => 'resources/views']]]]]));
$app->instance('modules', new class
{
    public function find($name)
    {
        return $this;
    }

    public function getPath()
    {
        return dirname(__DIR__);
    }
});
$app->instance('blade.compiler', new class
{
    public function componentNamespace(...$args) {}
});
$db = new Manager($app);
$db->addConnection(['driver' => 'sqlite', 'database' => ':memory:']);
$app->instance('db', $db->getDatabaseManager());
$app->instance('db.schema', $db->getConnection()->getSchemaBuilder());
$migration = require glob(__DIR__.'/../database/migrations/*.php')[0];
$migration->up();

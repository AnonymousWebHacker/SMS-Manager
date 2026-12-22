<?php

use Illuminate\Config\Repository;
use Illuminate\Database\Capsule\Manager;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Facade;

$loader = require __DIR__.'/../../InvoiceShelf/vendor/autoload.php';
$root = getenv('SMS_PACKAGE_PATH') ?: dirname(__DIR__);
$loader->addPsr4('Modules\\SmsManager\\', $root.'/app', true);
function check(bool $value, string $name): void
{
    if (! $value) {
        throw new Exception($name);
    }
    echo "OK $name\n";
}
$app = new Application($root);
Facade::setFacadeApplication($app);
$app->instance('files', new Filesystem);
$app->instance('encrypter', new \Illuminate\Encryption\Encrypter(random_bytes(32), 'AES-256-CBC'));
$app->instance('config', new Repository(['view' => ['paths' => []], 'modules' => ['paths' => ['generator' => ['config' => ['path' => 'config'], 'lang' => ['path' => 'lang'], 'views' => ['path' => 'resources/views']]]]]));
$app->instance('modules', new class
{
    public function find($name)
    {
        return $this;
    }

    public function getPath()
    {
        return app()->basePath();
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
$migrations = [];
foreach (glob($root.'/database/migrations/*.php') as $file) {
    $migration = require $file;
    $migration->up();
    $migrations[] = $migration;
}

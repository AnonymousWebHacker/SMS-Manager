<?php

namespace Modules\SmsManager\Providers;

use App\Domains\Sales\Events\InvoiceIssued;
use App\Platform\Modules\Contracts\InvoiceReminderReader;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Event;
use InvoiceShelf\Modules\Registry;
use InvoiceShelf\Modules\Support\ModuleServiceProvider;
use Modules\SmsManager\BackfillRecipients;
use Modules\SmsManager\ConsentCommand;
use Modules\SmsManager\Dispatch;
use Modules\SmsManager\Gateway;
use Modules\SmsManager\Host;
use Modules\SmsManager\Queue;
use Modules\SmsManager\SaldarHost;
use Modules\SmsManager\SmsGate;
use Modules\SmsManager\UnavailableHost;

final class SmsManagerServiceProvider extends ModuleServiceProvider
{
    protected array $commands = [Dispatch::class, ConsentCommand::class, BackfillRecipients::class];

    protected string $name = 'SmsManager';

    protected string $nameLower = 'smsmanager';

    public function register(): void
    {
        parent::register();
        $this->app->bindIf(Host::class, static fn ($app) => $app->bound(InvoiceReminderReader::class)
                ? $app->make(SaldarHost::class)
                : new UnavailableHost
        );
        $this->app->bindIf(Gateway::class, SmsGate::class);
    }

    public function boot(): void
    {
        parent::boot();
        Registry::registerScript('sms-manager', module_path($this->name, 'dist/init.js'));
        Registry::registerStyle('sms-manager', module_path($this->name, 'dist/style.css'));
        Event::listen(InvoiceIssued::class, static function (InvoiceIssued $event) {
            try {
                app(Queue::class)->issued($event->companyId, $event->invoiceId);
            } catch (\Throwable) {
                logger()->warning('SMS Manager could not queue an invoice');
            }
        });
        Registry::registerAbility('sms-manager', ['ability' => 'manage-settings', 'name' => 'SMS Manager']);
        Registry::registerMenu('sms-manager', [
            'title' => 'Notificaciones por SMS',
            'link' => '/admin/settings/sms-manager',
            'icon' => 'ChatBubbleLeftRightIcon',
            'group' => 'company-settings',
            'admin_title' => 'SMS Manager',
            'admin_link' => '/admin/administration/modules/sms-manager/manage',
            'ability' => 'sms-manager:manage-settings',
        ]);
        $this->loadRoutesFrom(module_path($this->name, 'routes/api.php'));
    }

    protected function configureSchedules(Schedule $schedule): void
    {
        $schedule->command('sms-manager:dispatch')->everyMinute()->withoutOverlapping(30);
    }
}

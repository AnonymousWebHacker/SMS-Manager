<?php

namespace Modules\SmsManager;

use Illuminate\Http\Request;
use Throwable;

final class Controller
{
    public function access(Request $request): array
    {
        return ['admin' => $request->user()->isSuperAdmin()];
    }

    public function read(Request $request, Queue $queue): array
    {
        $company = (int) $request->header('company');
        abort_unless(Access::owner($request), 403);

        return ['company_id' => $company] + $queue->settings($company);
    }

    public function save(Input $request, Queue $queue): array
    {
        $company = (int) $request->header('company');
        $queue->configure($company, $request->safe()->except('company_id'));

        return ['company_id' => $company] + $queue->settings($company);
    }

    public function status(Request $request, Gateway $gateway): array
    {
        abort_unless($this->access($request)['admin'], 403);

        return $gateway->status() + ['templates' => Invoice::templates()];
    }

    public function link(Input $request, Gateway $gateway): array
    {
        $v = $request->validated();
        try {
            $gateway->link($v['username'], $v['password'], $v['device'], $v['sim']);
        } catch (Throwable) {
            abort(502, 'No se pudo vincular el dispositivo.');
        }

        return $gateway->status() + ['templates' => Invoice::templates()];
    }

    public function unlink(Request $request, Gateway $gateway): array
    {
        abort_unless($this->access($request)['admin'], 403);
        $gateway->unlink();

        return $gateway->status() + ['templates' => Invoice::templates()];
    }

    public function test(Input $request, Queue $queue): array
    {
        abort_unless($this->access($request)['admin'], 403);

        try {
            $queue->test($request->validated('phone'), $request->validated('key'), $request->validated('template'));
        } catch (\DomainException) {
            abort(403);
        }

        return $queue->history(1);
    }

    public function history(Input $request, Queue $queue): array
    {
        abort_unless($this->access($request)['admin'], 403);

        return $queue->historyPage($request->integer('page', 1), $request->integer('per_page', 25));
    }
}

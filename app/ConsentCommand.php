<?php

namespace Modules\SmsManager;

use Illuminate\Console\Command;

final class ConsentCommand extends Command
{
    protected $signature = 'sms-manager:consent {action : grant or revoke} {company} {customer}';

    protected $description = 'Register or withdraw explicit pilot consent for one company and customer';

    public function handle(Consents $consents): int
    {
        $valid = ['options' => ['min_range' => 1]];
        $company = filter_var($this->argument('company'), FILTER_VALIDATE_INT, $valid);
        $customer = filter_var($this->argument('customer'), FILTER_VALIDATE_INT, $valid);
        if (! $company || ! $customer) {
            return self::INVALID;
        }
        if ($this->argument('action') === 'revoke') {
            $consents->revoke($company, $customer);

            return self::SUCCESS;
        }
        if ($this->argument('action') !== 'grant' || ! $this->input->isInteractive()) {
            return self::INVALID;
        }
        $phone = $this->secret('Número de prueba autorizado en formato E.164', false);
        if (! $phone || ! $this->confirm("¿Confirmas el consentimiento explícito para este número del cliente $customer en la empresa $company?")) {
            return self::FAILURE;
        }
        try {
            $consents->grant($company, $customer, $phone);
        } catch (\DomainException) {
            $this->error('Se requiere un número E.164 de la lista de pruebas.');

            return self::FAILURE;
        }

        return self::SUCCESS;
    }
}

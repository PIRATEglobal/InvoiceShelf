<?php

namespace Modules\BankReconciliation;

use Illuminate\Support\Facades\Gate;
use Modules\AiAssistant\Application\AiConfigurationService;
use Modules\AiAssistant\Application\AiTextGenerationService;
use Nwidart\Modules\Facades\Module;

class ReceiptAdvisor
{
    public function available(int $company): bool
    {
        try {
            if (! Module::find('AiAssistant')?->isEnabled() || ! class_exists(AiTextGenerationService::class) || ! Gate::allows('use ai')) {
                return false;
            }
            $config = app(AiConfigurationService::class)->resolveForCompany($company);

            return ! empty($config['text_generation_enabled']) && ! empty($config['ai_text_generation_model']);
        } catch (\Throwable) {
            return false;
        }
    }

    public function choose(int $company, array $features): string
    {
        return app(AiTextGenerationService::class)->generate($company, 'Rank receipt candidates for a booked debit. Amount and currency already match. Prefer an exact reference, then distinctive word overlap and plausible date. If ambiguous or no lexical evidence, return 0. Output only the integer index.', json_encode($features, JSON_THROW_ON_ERROR));
    }
}

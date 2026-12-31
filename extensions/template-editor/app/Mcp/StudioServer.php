<?php

namespace Modules\TemplateEditor\Mcp;

use App\Platform\Mcp\Servers\InvoiceShelfServer;

final class StudioServer extends InvoiceShelfServer
{
    protected function boot(): void
    {
        parent::boot();
        $this->tools[] = ReadTemplates::class;
        $this->tools[] = SaveTemplateDraft::class;
    }
}

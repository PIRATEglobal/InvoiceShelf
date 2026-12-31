<?php

namespace Modules\TemplateEditor\Mcp;

use App\Platform\Mcp\McpContext;
use Illuminate\Http\Request;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;

trait DraftRequest
{
    public function shouldRegister(McpContext $context): bool
    {
        $auth = app(ModuleAuthorization::class);
        $user = $context->user->id;
        $company = $context->company->id;

        return parent::shouldRegister($context) && $auth->allows($user, $company, 'template-editor:view')
            && (! $this->writes() || $auth->allows($user, $company, 'template-editor:edit'));
    }

    private function scoped(McpContext $context, string $body = ''): Request
    {
        abort_unless($this->shouldRegister($context), 403);
        $request = Request::create('/', $this->writes() ? 'POST' : 'GET', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_COMPANY' => (string) $context->company->id], $body);
        $request->setUserResolver(fn () => $context->user);

        return $request;
    }
}

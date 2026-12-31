<?php

namespace Modules\TemplateEditor\Mcp;

use App\Platform\Mcp\McpContext;
use App\Platform\Mcp\Tools\McpWriteTool;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Support\Str;
use Laravel\Mcp\Request;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Tools\Annotations\IsDestructive;
use Laravel\Mcp\Server\Tools\Annotations\IsOpenWorld;
use Modules\TemplateEditor\DraftController;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

#[Name('save_template_draft')]
#[Description('Append an immutable draft revision for human review. Use a new UUID and expected_revision zero for creation. Pass the entire v1 JSON design as package_json. Cannot publish, bind or send.')]
#[IsOpenWorld(false)]
#[IsDestructive(false)]
final class SaveTemplateDraft extends McpWriteTool
{
    use DraftRequest;

    public function schema(JsonSchema $schema): array
    {
        return ['draft_id' => $schema->string()->required(), 'expected_revision' => $schema->integer()->required(), 'package_json' => $schema->string()->required()];
    }

    protected function write(Request $request, McpContext $context): array
    {
        $id = $request->get('draft_id');
        $expected = $request->get('expected_revision');
        $body = $request->get('package_json');
        if (! is_string($id) || ! Str::isUuid($id) || ! is_int($expected) || $expected < 0 || ! is_string($body)) {
            $this->refuse('A UUID, expected revision and complete JSON package are required.');
        }
        try {
            return app(DraftController::class)->append($this->scoped($context, $body), $context->company->id, $id, $expected)->getData(true);
        } catch (HttpExceptionInterface $e) {
            $this->refuse($e->getStatusCode() === 409 ? 'Revision conflict. Read the latest version before editing.' : 'Template draft refused.');
        }
    }
}

<?php

namespace Modules\TemplateEditor;

use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;

final class DraftController
{
    public function __construct(private ModuleAuthorization $auth) {}

    private function actor(Request $request, int $companyId, bool $edit = false): int
    {
        $id = (int) $request->user()->getAuthIdentifier();
        abort_unless($request->header('company') === (string) $companyId && $this->auth->allows($id, $companyId, 'template-editor:view'), 403);
        if ($edit) {
            abort_unless($this->auth->allows($id, $companyId, 'template-editor:edit'), 403);
        }

        return $id;
    }

    public function index(Request $request, int $companyId): JsonResponse
    {
        $this->actor($request, $companyId);
        $list = DB::table('studio_draft_revisions as d')->where('d.company_id', $companyId)
            ->whereNotExists(fn ($q) => $q->selectRaw('1')->from('studio_draft_revisions as r')->whereColumn('r.company_id', 'd.company_id')->whereColumn('r.draft_id', 'd.draft_id')->whereColumn('r.revision', '>', 'd.revision'))
            ->orderBy('d.name')->orderBy('d.draft_id')->get(['d.name', 'd.draft_id', 'd.revision', 'd.created_at']);

        return response()->json(['company' => $companyId, 'drafts' => $list])->header('Cache-Control', 'private, no-store');
    }

    public function show(Request $request, int $companyId, string $draft, int $revision): JsonResponse
    {
        $this->actor($request, $companyId);
        $row = DB::table('studio_draft_revisions')->where(['company_id' => $companyId, 'draft_id' => $draft, 'revision' => $revision])->first();
        abort_unless($row, 404);

        return response()->json(['company' => $companyId, 'draft' => $draft, 'revision' => $revision, 'package' => DesignPackage::read($row->payload)])->header('Cache-Control', 'private, no-store');
    }

    public function append(Request $request, int $companyId, string $draft, int $expected): JsonResponse
    {
        $actor = $this->actor($request, $companyId, true);
        abort_unless($request->isJson(), 415);
        $package = DesignPackage::read($request->getContent());
        $scope = ['company_id' => $companyId, 'draft_id' => $draft];
        try {
            DB::transaction(function () use ($scope, $expected, $actor, $package) {
                $head = DB::table('studio_draft_revisions')->where($scope)->orderByDesc('revision')->lockForUpdate()->first();
                abort_if((int) ($head->revision ?? 0) !== $expected, 409);
                DB::table('studio_draft_revisions')->insert($scope + ['revision' => $expected + 1, 'actor_id' => $actor, 'name' => $package->design->name, 'payload' => json_encode($package, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), 'created_at' => now()]);
            }, 3);
        } catch (UniqueConstraintViolationException) {
            abort(409);
        }

        return response()->json(['company' => $companyId, 'draft' => $draft, 'revision' => $expected + 1], 201)->header('Cache-Control', 'private, no-store');
    }
}

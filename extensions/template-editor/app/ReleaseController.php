<?php

namespace Modules\TemplateEditor;

use App\Domains\Sales\Models\Invoice;
use App\Domains\Sales\Models\RecurringInvoice;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;
use Nwidart\Modules\Facades\Module;

final class ReleaseController
{
    public function __construct(private ModuleAuthorization $auth, private SettingsStore $settings, private CompanyProfile $profile) {}

    private function actor(Request $request, int $companyId, string $ability): int
    {
        $actor = (int) $request->user()->getAuthIdentifier();
        abort_unless($request->header('company') === (string) $companyId && $this->auth->allows($actor, $companyId, 'template-editor:view') && $this->auth->allows($actor, $companyId, 'template-editor:'.$ability), 403);
        abort_unless(Module::find('TemplateRuntime')?->isEnabled(), 409);

        return $actor;
    }

    private static function validAccount(string $iban): bool
    {
        if (! preg_match('/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/D', $iban) || (str_starts_with($iban, 'DE') && ! preg_match('/^DE[0-9]{20}$/D', $iban))) {
            return false;
        }
        $remainder = 0;
        foreach (str_split(substr($iban, 4).substr($iban, 0, 4)) as $char) {
            $value = (int) base_convert($char, 36, 10);
            $remainder = ($remainder * ($value < 10 ? 10 : 100) + $value) % 97;
        }

        return $remainder === 1;
    }

    private function snapshot(Request $request, int $companyId, string $draft, int $revision): string
    {
        $row = DB::table('studio_draft_revisions')->where(['company_id' => $companyId, 'draft_id' => $draft])->orderByDesc('revision')->lockForUpdate()->first();
        abort_unless($row, 404);
        abort_unless((int) $row->revision === $revision, 409);
        $package = DesignPackage::read($row->payload);
        abort_unless(in_array($package->design->layout, ['Pur', 'Klar', 'Edition'], true), 422);
        $company = ($this->profile)($request, $companyId, $this->auth, $this->settings)->getData();
        abort_unless($company->accountAccess, 403);
        abort_unless(filled($company->name) && filled($company->street) && filled($company->city) && filled($company->country) && ($company->vat || $company->tax) && self::validAccount((string) $company->iban) && ! $company->logoUnavailable, 422, 'Incomplete company profile.');
        unset($company->canPublish,$company->canApply,$company->userId,$company->accountAccess,$company->canEditDrafts,$company->draftsAvailable);

        abort_if(in_array('note', $package->design->order, true) && blank($package->design->note), 422, 'Empty note block.');
        $rgb = array_map(static function (string $hex) {
            $value = hexdec($hex) / 255;

            return $value <= 0.04045 ? $value / 12.92 : (($value + 0.055) / 1.055) ** 2.4;
        }, str_split(substr($package->design->color, 1), 2));
        $ratio = 1.05 / (0.05 + 0.2126 * $rgb[0] + 0.7152 * $rgb[1] + 0.0722 * $rgb[2]);
        $warnings = $ratio < 4.5 ? ['low_contrast'] : [];

        return json_encode(compact('company', 'draft', 'revision', 'package', 'warnings'), JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    public function review(Request $request, int $companyId, string $draft, int $revision): JsonResponse
    {
        $actor = $this->actor($request, $companyId, 'publish');
        $snapshot = $this->snapshot($request, $companyId, $draft, $revision);
        $digest = hash('sha256', $snapshot);
        $ticket = Crypt::encryptString(json_encode(['publish', $actor, $companyId, $digest, now()->addMinutes(10)->timestamp], JSON_THROW_ON_ERROR));

        return response()->json(['company' => $companyId, 'snapshot' => json_decode($snapshot), 'digest' => $digest, 'ticket' => $ticket])->header('Cache-Control', 'private, no-store');
    }

    public function publish(Request $request, int $companyId, string $draft, int $revision): JsonResponse
    {
        $actor = $this->actor($request, $companyId, 'publish');
        abort_unless($request->isJson() && $request->input('confirm') === true && is_string($request->input('ticket')), 422);
        try {
            $grant = json_decode(Crypt::decryptString($request->input('ticket')), true);
        } catch (DecryptException) {
            abort(403);
        }
        try {
            $id = DB::transaction(function () use ($request, $companyId, $draft, $revision, $actor, $grant) {
                $snapshot = $this->snapshot($request, $companyId, $draft, $revision);
                $digest = hash('sha256', $snapshot);
                abort_unless(is_array($grant) && count($grant) === 5 && array_slice($grant, 0, 4) === ['publish', $actor, $companyId, $digest] && $grant[4] > now()->timestamp, 403);

                abort_unless($request->input('acknowledged', []) === json_decode($snapshot)->warnings, 422, 'Review outstanding warnings.');

                return DB::table('studio_releases')->insertGetId(['company_id' => $companyId, 'draft_id' => $draft, 'revision' => $revision, 'actor_id' => $actor, 'digest' => $digest, 'snapshot' => $snapshot, 'created_at' => now()]);
            });
        } catch (UniqueConstraintViolationException) {
            abort(409);
        }

        return response()->json(['company' => $companyId, 'release' => $id, 'revision' => $revision], 201);
    }

    public function targets(Request $request, int $companyId, string $draft): JsonResponse
    {
        $this->actor($request, $companyId, 'apply');
        $release = DB::table('studio_releases')->where(['company_id' => $companyId, 'draft_id' => $draft])->orderByDesc('revision')->first(['id', 'revision']);
        abort_unless($release, 404);
        $targets = [];
        foreach (['invoice' => Invoice::class, 'series' => RecurringInvoice::class] as $kind => $model) {
            $query = $model::where('company_id', $companyId)->with('customer.billingAddress')->orderByDesc('id');
            if ($kind === 'invoice') {
                $query->where('status', Invoice::STATUS_DRAFT)->where('sent', false);
            }
            $previous = DB::table('studio_bindings')->where(['company_id' => $companyId, 'kind' => $kind])->pluck('release_id', 'document_id');
            foreach ($query->limit(100)->get() as $record) {
                if (! $request->user()->can('update', $record)) {
                    continue;
                }
                $label = $kind === 'invoice' ? $record->invoice_number : 'Serie #'.$record->id;
                $targets[] = ['kind' => $kind, 'id' => $record->id, 'label' => $label.' · '.$record->customer?->billingAddress?->name, 'previous' => (int) ($previous[$record->id] ?? 0)];
            }
        }

        return response()->json(['company' => $companyId, 'release' => (int) $release->id, 'revision' => (int) $release->revision, 'targets' => $targets])->header('Cache-Control', 'private, no-store');
    }

    public function bind(Request $request, int $companyId, int $release, string $kind, int $document): JsonResponse
    {
        $actor = $this->actor($request, $companyId, 'apply');
        abort_unless($request->isJson() && $request->input('confirm') === true && is_int($request->input('previous')), 422);
        DB::transaction(function () use ($request, $companyId, $release, $kind, $document, $actor) {
            $model = match ($kind) {
                'invoice' => Invoice::class,'series' => RecurringInvoice::class,default => abort(404)
            };
            $record = $model::where('company_id', $companyId)->lockForUpdate()->findOrFail($document);
            abort_unless($request->user()->can('update', $record), 403);
            abort_if($kind === 'invoice' && ($record->status !== Invoice::STATUS_DRAFT || $record->sent), 409);
            $row = DB::table('studio_releases')->where(['company_id' => $companyId, 'id' => $release])->first();
            abort_unless($row, 404);
            abort_unless(hash_equals($row->digest, hash('sha256', $row->snapshot)), 409);
            if ($kind === 'series') {
                abort_if(DB::table('studio_releases')->where(['company_id' => $companyId, 'draft_id' => $row->draft_id])->where('revision', '>', $row->revision)->exists(), 409);
            }
            $key = ['company_id' => $companyId, 'kind' => $kind, 'document_id' => $document];
            abort_unless((int) DB::table('studio_bindings')->where($key)->value('release_id') === $request->input('previous'), 409);
            DB::table('studio_bindings')->updateOrInsert($key, ['release_id' => $release, 'actor_id' => $actor, 'updated_at' => now()]);
            $record->forceFill(['template_name' => 'studio'])->saveOrFail();
        });

        return response()->json(['company' => $companyId] + compact('release', 'kind', 'document'));
    }
}

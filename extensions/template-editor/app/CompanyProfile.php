<?php

namespace Modules\TemplateEditor;

use App\Domains\Accounts\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use InvoiceShelf\Modules\Contracts\Host\ModuleAuthorization;
use InvoiceShelf\Modules\Contracts\Host\SettingsStore;

final class CompanyProfile
{
    public function __invoke(Request $request, int $companyId, ModuleAuthorization $auth, SettingsStore $settings): JsonResponse
    {
        $userId = (int) $request->user()->getAuthIdentifier();
        abort_unless($request->header('company') === (string) $companyId && $auth->allows($userId, $companyId, 'template-editor:view'), 403);
        $company = Company::findOrFail($companyId);
        // Older contact rows may share the company key. Never use them as sender details.
        $address = $company->address()->whereNull('customer_id')->whereNull('user_id')
            ->where(fn ($query) => $query->whereNull('type')->orWhereNotIn('type', ['billing', 'shipping']))->first();
        $account = $auth->allows($userId, $companyId, 'e-invoicing:manage-settings');
        $media = $company->getFirstMedia('logo');
        $logo = null;
        if ($media && $media->disk === 'public' && $media->size <= 4194304) {
            $stream = Storage::disk('public')->readStream($media->getPathRelativeToRoot());
            if (is_resource($stream)) {
                try {
                    $bytes = stream_get_contents($stream, 4194305);
                } finally {
                    fclose($stream);
                }
                $info = $bytes && strlen($bytes) <= 4194304 ? @getimagesizefromstring($bytes) : false;
                if ($info && $info[0] > 0 && $info[1] > 0 && $info[0] * $info[1] <= 4000000
                    && in_array($info['mime'], ['image/png', 'image/jpeg', 'image/webp', 'image/gif'], true)) {
                    $logo = 'data:'.$info['mime'].';base64,'.base64_encode($bytes);
                }
            }
        }

        return response()->json([
            'id' => $companyId, 'userId' => $userId, 'name' => $company->name,
            'logo' => $logo, 'logoUnavailable' => $media !== null && ! $logo,
            'street' => trim($address?->address_street_1.' '.$address?->address_street_2),
            'city' => trim($address?->zip.' '.$address?->city),
            'country' => $address?->country?->name,
            'vat' => $company->vat_id, 'tax' => $company->tax_id,
            'language' => $settings->getCompany($companyId, 'language') === 'en' ? 'en' : 'de',
            'canPublish' => $account && $auth->allows($userId, $companyId, 'template-editor:publish'),
            'canApply' => $auth->allows($userId, $companyId, 'template-editor:apply'),
            'accountAccess' => $account,
            'draftsAvailable' => Schema::hasTable('studio_draft_revisions'),
            'canEditDrafts' => $auth->allows($userId, $companyId, 'template-editor:edit'),
            'iban' => $account ? $settings->getCompany($companyId, 'module.e-invoicing.iban') : null,
            'bic' => $account ? $settings->getCompany($companyId, 'module.e-invoicing.bic') : null,
        ])->header('Cache-Control', 'private, no-store');
    }
}

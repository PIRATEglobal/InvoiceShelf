<?php

namespace Modules\TemplateEditor\Runtime;

use App\Domains\Sales\Models\Invoice;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use LogicException;

// Isolated, in-memory feasibility experiment. No production migration or listener.
final class RevisionProbe
{
    public function installForTest(): void
    {
        if (! app()->environment('testing') || DB::connection()->getDatabaseName() !== ':memory:') {
            throw new LogicException('Only available in memory.');
        }
        Schema::create('studio_versions', function (Blueprint $t) {
            $t->integer('company');
            $t->integer('version');
            $t->primary(['company', 'version']);
        });
        Schema::create('studio_bindings', function (Blueprint $t) {
            $t->integer('company');
            $t->integer('document');
            $t->integer('version');
            $t->primary(['company', 'document']);
        });
        Invoice::created(function (Invoice $invoice) {
            if ($invoice->template_name !== 'studio') {
                return;
            }
            $company = $invoice->company_id;
            $version = DB::table('studio_versions')->where('company', $company)->max('version');
            if (! $version) {
                throw new LogicException('No published layout');
            }
            DB::table('studio_bindings')->insert(['company' => $company, 'document' => $invoice->id, 'version' => $version]);
        });
    }

    public function publish(int $company, int $version): void
    {
        DB::table('studio_versions')->insert(compact('company', 'version'));
    }

    public function change(Invoice $invoice, int $expected, int $next): void
    {
        DB::transaction(function () use ($invoice, $expected, $next) {
            $record = Invoice::whereKey($invoice->id)->where('company_id', $invoice->company_id)->lockForUpdate()->firstOrFail();
            if ($record->status !== 'DRAFT' || $record->sent || $record->template_name !== 'studio' ||
                ! DB::table('studio_versions')->where(['company' => $record->company_id, 'version' => $next])->exists() ||
                DB::table('studio_bindings')->where(['document' => $record->id, 'company' => $record->company_id, 'version' => $expected])->update(['version' => $next]) !== 1) {
                throw new LogicException('Unavailable, stale or fixed revision');
            }
        });
    }

    public function version(Invoice $invoice): int
    {
        return DB::table('studio_bindings')->where(['document' => $invoice->id, 'company' => $invoice->company_id])->sole()->version;
    }

    public function count(): int
    {
        return DB::table('studio_bindings')->count();
    }
}

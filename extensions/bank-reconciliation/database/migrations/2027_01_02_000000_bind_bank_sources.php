<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('br_accounts', function (Blueprint $t) {
            $t->string('source_binding', 64)->nullable();
            $t->unique(['company_id', 'source_binding'], 'br_binding_unique');
        });
        foreach (DB::table('br_accounts')->lazyById() as $account) {
            $first = DB::table('br_imports')->where('account_id', $account->id)->whereIn('source', ['camt', 'qonto'])->orderBy('id')->value('profile');
            if ($first !== null) {
                $binding = json_decode($first, true, 512, JSON_THROW_ON_ERROR)['binding'];
                DB::table('br_accounts')->where('id', $account->id)->update(['source_binding' => $binding]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('br_accounts', function (Blueprint $t) {
            $t->dropUnique('br_binding_unique');
            $t->dropColumn('source_binding');
        });
    }
};

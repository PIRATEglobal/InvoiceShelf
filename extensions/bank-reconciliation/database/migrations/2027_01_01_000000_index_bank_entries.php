<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('br_entries', function (Blueprint $t) {
            $t->index(['account_id', 'day', 'id'], 'br_entries_recent');
            $t->index(['account_id', 'state', 'day', 'id'], 'br_entries_state_recent');
        });
    }

    public function down(): void
    {
        Schema::table('br_entries', function (Blueprint $t) {
            $t->dropIndex('br_entries_recent');
            $t->dropIndex('br_entries_state_recent');
        });
    }
};

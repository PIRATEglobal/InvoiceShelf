<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('studio_draft_revisions', function (Blueprint $table) {
            $table->unsignedBigInteger('company_id');
            $table->uuid('draft_id');
            $table->unsignedInteger('revision');
            $table->unsignedBigInteger('actor_id');
            $table->string('name', 64);
            $table->text('payload');
            $table->timestamp('created_at');
            $table->primary(['company_id', 'draft_id', 'revision']);
        });
    }

    public function down(): void
    {
        // Both manifests declare forward-only migrations. Never erase company drafts on rollback.
        throw new LogicException('Draft revisions are retained. Rollback is not supported.');
    }
};

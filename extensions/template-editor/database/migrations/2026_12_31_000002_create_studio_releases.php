<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('studio_releases', function (Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('company_id');
            $t->uuid('draft_id');
            $t->unsignedInteger('revision');
            $t->unsignedBigInteger('actor_id');
            $t->string('digest', 64);
            $t->longText('snapshot');
            $t->timestamp('created_at');
            $t->unique(['company_id', 'draft_id', 'revision']);
        });
        Schema::create('studio_bindings', function (Blueprint $t) {
            $t->unsignedBigInteger('company_id');
            $t->string('kind', 12);
            $t->unsignedBigInteger('document_id');
            $t->unsignedBigInteger('release_id');
            $t->unsignedBigInteger('actor_id')->nullable();
            $t->timestamp('updated_at');
            $t->primary(['company_id', 'kind', 'document_id']);
        });
    }

    public function down(): void
    {
        throw new LogicException('Retain published invoice versions.');
    }
};

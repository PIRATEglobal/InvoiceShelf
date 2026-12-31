<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('br_accounts', function (Blueprint $t) {
            $t->id();
            $t->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $t->string('name', 64);
            $t->unique(['company_id', 'name']);
            $t->text('profile')->nullable();
        });
        Schema::create('br_imports', function (Blueprint $t) {
            $t->id();
            $t->foreignId('account_id')->constrained('br_accounts')->cascadeOnDelete();
            $t->string('digest', 64);
            $t->unique(['account_id', 'digest']);
            $t->string('source', 10);
            $t->text('profile');
            $t->unsignedBigInteger('actor');
            $t->timestamp('created_at');
            $t->integer('added');
            $t->integer('skipped');
        });
        Schema::create('br_entries', function (Blueprint $t) {
            $t->id();
            $t->foreignId('account_id')->constrained('br_accounts')->cascadeOnDelete();
            $t->unsignedBigInteger('batch');
            $t->integer('line');
            $t->date('day');
            $t->bigInteger('cents');
            $t->string('external', 64)->nullable();
            $t->unique(['account_id', 'external']);
            $t->string('fingerprint', 64);
            $t->index(['account_id', 'fingerprint']);
            $t->text('details');
            $t->string('document', 100)->nullable()->unique();
            $t->string('linked_by', 16)->nullable();
            $t->string('state', 16);
            $t->unsignedBigInteger('payment_id')->nullable()->unique();
            $t->unsignedBigInteger('invoice_id')->nullable();
            $t->unsignedBigInteger('actor')->nullable();
            $t->timestamp('decided_at')->nullable();
            $t->text('reason')->nullable();
        });
    }

    public function down(): void
    {
        foreach (['br_entries', 'br_imports', 'br_accounts'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};

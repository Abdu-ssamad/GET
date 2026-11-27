<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // "groups" is a reserved word in MySQL 8; Laravel always quotes identifiers,
        // so the table name is safe as-is.
        Schema::create('groups', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. "GI S1 - Groupe 1"
            $table->unsignedInteger('student_count');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('groups');
    }
};

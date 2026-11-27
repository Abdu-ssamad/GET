<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sessions', function (Blueprint $table) {
            $table->id();
            // constrained() creates the index on each foreign key automatically.
            // The default delete behaviour is RESTRICT: a used record cannot be deleted.
            $table->foreignId('subject_id')->constrained()->restrictOnDelete();
            $table->foreignId('teacher_id')->constrained()->restrictOnDelete();
            $table->foreignId('room_id')->constrained()->restrictOnDelete();
            $table->foreignId('group_id')->constrained()->restrictOnDelete();
            $table->unsignedTinyInteger('day_of_week'); // 1 = Monday ... 6 = Saturday
            $table->time('start_time');
            $table->time('end_time');
            $table->string('type'); // lecture | tutorial | practical (Cours | TD | TP)
            $table->text('notes')->nullable();
            $table->timestamps();

            // Speeds up "everything scheduled on day X" lookups and conflict scans.
            $table->index(['day_of_week', 'start_time', 'end_time'], 'sessions_day_time_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendances', function (Blueprint $table) {
            $table->foreignId('work_shift_id')->nullable()->constrained()->nullOnDelete()->after('employee_id');
            $table->decimal('clock_in_lat', 10, 7)->nullable()->after('clock_in');
            $table->decimal('clock_in_lng', 10, 7)->nullable()->after('clock_in_lat');
            $table->string('clock_in_photo')->nullable()->after('clock_in_lng');
            $table->string('clock_in_address')->nullable()->after('clock_in_photo');
            $table->decimal('clock_out_lat', 10, 7)->nullable()->after('clock_out');
            $table->decimal('clock_out_lng', 10, 7)->nullable()->after('clock_out_lat');
            $table->string('clock_out_photo')->nullable()->after('clock_out_lng');
            $table->string('clock_out_address')->nullable()->after('clock_out_photo');
        });

        Schema::table('employees', function (Blueprint $table) {
            $table->foreignId('work_shift_id')->nullable()->constrained()->nullOnDelete()->after('tax_status');
        });
    }

    public function down(): void
    {
        Schema::table('attendances', function (Blueprint $table) {
            $table->dropForeign(['work_shift_id']);
            $table->dropColumn([
                'work_shift_id',
                'clock_in_lat', 'clock_in_lng', 'clock_in_photo', 'clock_in_address',
                'clock_out_lat', 'clock_out_lng', 'clock_out_photo', 'clock_out_address',
            ]);
        });

        Schema::table('employees', function (Blueprint $table) {
            $table->dropForeign(['work_shift_id']);
            $table->dropColumn('work_shift_id');
        });
    }
};

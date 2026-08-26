<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payrolls', function (Blueprint $table) {
            $table->string('tax_status', 10)->default('TK/0')->after('status');
            $table->decimal('gross_salary', 12, 2)->default(0)->after('basic_salary');
            $table->decimal('bpjs_kes_employee', 12, 2)->default(0)->after('overtime');
            $table->decimal('bpjs_kes_company', 12, 2)->default(0)->after('bpjs_kes_employee');
            $table->decimal('bpjs_jht_employee', 12, 2)->default(0)->after('bpjs_kes_company');
            $table->decimal('bpjs_jht_company', 12, 2)->default(0)->after('bpjs_jht_employee');
            $table->decimal('bpjs_jp_employee', 12, 2)->default(0)->after('bpjs_jht_company');
            $table->decimal('bpjs_jp_company', 12, 2)->default(0)->after('bpjs_jp_employee');
            $table->decimal('bpjs_jkk', 12, 2)->default(0)->after('bpjs_jp_company');
            $table->decimal('bpjs_jkm', 12, 2)->default(0)->after('bpjs_jkk');
            $table->decimal('pph21', 12, 2)->default(0)->after('bpjs_jkm');
            $table->json('allowances_detail')->nullable()->after('pph21');
            $table->json('deductions_detail')->nullable()->after('allowances_detail');
        });
    }

    public function down(): void
    {
        Schema::table('payrolls', function (Blueprint $table) {
            $table->dropColumn([
                'tax_status', 'gross_salary',
                'bpjs_kes_employee', 'bpjs_kes_company',
                'bpjs_jht_employee', 'bpjs_jht_company',
                'bpjs_jp_employee', 'bpjs_jp_company',
                'bpjs_jkk', 'bpjs_jkm', 'pph21',
                'allowances_detail', 'deductions_detail',
            ]);
        });
    }
};

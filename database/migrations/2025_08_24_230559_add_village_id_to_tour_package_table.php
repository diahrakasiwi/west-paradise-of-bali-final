<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('tour_package', function (Blueprint $table) {
            // Tambahkan kolom jika belum ada
            if (!Schema::hasColumn('tour_package', 'village_id')) {
                $table->unsignedBigInteger('village_id')->nullable()->after('id');
            }

            // Tambahkan foreign key jika belum ada
            $table->foreign('village_id')
                  ->references('id')
                  ->on('villages')
                  ->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::table('tour_package', function (Blueprint $table) {
            $table->dropForeign(['village_id']);
            $table->dropColumn('village_id');
        });
    }
};

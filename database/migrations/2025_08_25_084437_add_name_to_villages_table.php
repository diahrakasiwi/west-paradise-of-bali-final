<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::table('villages', function (Blueprint $table) {
        $table->string('name')->after('id'); // atau 'village_name' sesuai selera
    });
}

public function down()
{
    Schema::table('villages', function (Blueprint $table) {
        $table->dropColumn('name');
    });
}

};

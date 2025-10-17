<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up()
    {
        Schema::table('villages', function (Blueprint $table) {
            if (Schema::hasColumn('villages', 'name')) {
                $table->dropColumn('name');
            }
            if (Schema::hasColumn('villages', 'description')) {
                $table->dropColumn('description');
            }
            if (Schema::hasColumn('villages', 'facilities')) {
                $table->dropColumn('facilities');
            }
        });
    }

    public function down()
    {
        Schema::table('villages', function (Blueprint $table) {
            $table->string('name')->nullable();
            $table->text('description')->nullable();
            $table->text('facilities')->nullable();
        });
    }
};

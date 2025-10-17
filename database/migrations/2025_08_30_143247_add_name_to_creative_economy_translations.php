<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up()
    {
        Schema::table('creative_economy_translations', function (Blueprint $table) {
            if (!Schema::hasColumn('creative_economy_translations', 'name')) {
                $table->string('name')->after('locale');
            }
        });
    }

    public function down()
    {
        Schema::table('creative_economy_translations', function (Blueprint $table) {
            $table->dropColumn('name');
        });
    }
};

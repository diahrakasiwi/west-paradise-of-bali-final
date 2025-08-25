<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('images_tour_package', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('image_url');
            $table->uuid('tour_package_id');
            $table->timestamps();

            $table->foreign('tour_package_id')
                  ->references('id')
                  ->on('tour_package')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('images_tour_package');
    }
};

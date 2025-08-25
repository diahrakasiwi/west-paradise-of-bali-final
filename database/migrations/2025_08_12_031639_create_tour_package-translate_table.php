<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('tour_package_translations', function (Blueprint $table) {
            $table->id();
            $table->uuid('tour_package_id');
            $table->string('locale', 5);
            $table->string('title')->nullable();
            $table->string('slug')->nullable();
            $table->text('description')->nullable();
            $table->string('facilities')->nullable();
            $table->timestamps();

            $table->foreign('tour_package_id')
                ->references('id')
                ->on('tour_package')
                ->onDelete('cascade');

            $table->unique(['tour_package_id', 'locale']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('tour_package_translations');
    }
};

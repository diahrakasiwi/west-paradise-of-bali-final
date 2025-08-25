<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTourPackageViewsTable extends Migration
{
    public function up()
    {
        Schema::create('tour_package_views', function (Blueprint $table) {
            $table->id();
            $table->uuid('tour_package_id');
            $table->string('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();

            $table->foreign('tour_package_id')
                  ->references('id')
                  ->on('tour_package')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('tour_package_views');
    }
}

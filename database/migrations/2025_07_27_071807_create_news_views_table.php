<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateNewsViewsTable extends Migration
{
    public function up()
    {
        Schema::create('news_views', function (Blueprint $table) {
            $table->id();
            $table->uuid('news_id'); // UUID karena news.id adalah string
            $table->string('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();

            $table->foreign('news_id')->references('id')->on('news')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('news_views');
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateActivitesTable extends Migration
{
    public function up()
    {
        Schema::create('activites', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('evenement_id');

            $table->time('heure_debut');
            $table->time('heure_fin');
            $table->text('details')->nullable();

            $table->timestamps();

            // relation
            $table->foreign('evenement_id')
                  ->references('id')
                  ->on('evenements')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('activites');
    }
}

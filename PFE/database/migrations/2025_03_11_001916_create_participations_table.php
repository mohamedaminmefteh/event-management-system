<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateParticipationsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('participations', function (Blueprint $table) {
            $table->id();
            
            // Add the fields you requested
            $table->string('nom_participant');          // Name of the participant
            $table->string('event');                    // Event name
            $table->date('date_participation');         // Date of participation
            $table->integer('nombreFamille');           // Number of family members
            $table->enum('status', ['Confirmer', 'En attente', 'annulé'])->default('En attente'); // Status as enum
            $table->string('local');                    // Location
            $table->timestamps();                       // For created_at and updated_at
        });
    }
    

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('participations');
    }
}

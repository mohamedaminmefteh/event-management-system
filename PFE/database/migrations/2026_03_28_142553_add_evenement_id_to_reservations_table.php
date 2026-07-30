<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddEvenementIdToReservationsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->foreignId('evenement_id')->constrained('evenements')->onDelete('cascade');
            $table->foreignId('employe_id')->constrained('employes')->onDelete('cascade');
            $table->boolean('avec_famille')->default(false);
            $table->string('prenom_partenaire')->nullable();
            $table->string('nom_partenaire')->nullable();
            $table->string('cin_partenaire')->nullable();
            $table->integer('nombre_enfants')->nullable();
            $table->json('ages_enfants')->nullable();
            $table->string('statut')->default('CONFIRMEE');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropForeign(['evenement_id']);
            $table->dropForeign(['employe_id']);
            $table->dropColumn([
                'evenement_id',
                'employe_id',
                'avec_famille',
                'prenom_partenaire',
                'nom_partenaire',
                'cin_partenaire',
                'nombre_enfants',
                'ages_enfants',
                'statut'
            ]);
        });
    }
}


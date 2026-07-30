<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateEmployesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('employes', function (Blueprint $table) {
            $table->id();                          // Colonne id (auto-incrémentée)
            $table->string('nom');                 // Colonne nom (chaîne de caractères)
            $table->string('prenom');              // Colonne prénom (chaîne de caractères)
            $table->date('date_de_naissance');     // Colonne date_de_naissance (format date)
            $table->string('telephone');           // Colonne téléphone (chaîne de caractères)
            $table->string('mail');                // Colonne email (chaîne de caractères)
            $table->string('local');               // Colonne local (chaîne de caractères)
            $table->string('departement');         // Colonne département (chaîne de caractères)
            $table->string('situation');           // Colonne situation (chaîne de caractères)
            $table->string('statut');              // Colonne statut (chaîne de caractères)
            $table->timestamps();                 // Colonnes created_at et updated_at
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('employes');
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddColumnsToEvenementsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('evenements', function (Blueprint $table) {
            if (!Schema::hasColumn('evenements', 'categorie')) {
                $table->string('categorie')->nullable()->after('statut');
            }
            if (!Schema::hasColumn('evenements', 'image')) {
                $table->string('image')->nullable()->after('categorie');
            }
            if (!Schema::hasColumn('evenements', 'latitude')) {
                $table->decimal('latitude', 10, 8)->nullable()->after('image');
            }
            if (!Schema::hasColumn('evenements', 'longitude')) {
                $table->decimal('longitude', 11, 8)->nullable()->after('latitude');
            }
            if (!Schema::hasColumn('evenements', 'photos')) {
                $table->json('photos')->nullable()->after('longitude');
            }
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('evenements', function (Blueprint $table) {
            $table->dropColumn([
                'categorie',
                'image',
                'latitude',
                'longitude',
                'photos'
            ]);
        });
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Activite extends Model
{
    protected $fillable = ['evenement_id', 'heure_debut', 'heure_fin', 'details'];

    public function evenement()
    {
        return $this->belongsTo(Evenement::class);
    }
}

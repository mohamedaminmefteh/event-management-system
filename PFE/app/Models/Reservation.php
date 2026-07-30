<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    use HasFactory;

    protected $fillable = [
        'evenement_id',
        'employe_id',
        'avec_famille',
        'prenom_partenaire',
        'nom_partenaire',
        'cin_partenaire',
        'nombre_enfants',
        'ages_enfants',
        'statut',
    ];

    protected $casts = [
        'ages_enfants' => 'array',
        'avec_famille' => 'boolean',
    ];

    public function evenement()
    {
        return $this->belongsTo(Evenement::class);
    }

    public function employe()
    {
        return $this->belongsTo(Employe::class);
    }
}

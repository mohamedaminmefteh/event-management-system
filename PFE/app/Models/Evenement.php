<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;


class Evenement extends Model
{
    use HasFactory;

    protected $fillable = [
        'titre',
        'description',
        'date_debut',
        'date_fin',
        'lieu',
        'capacite',
        'categorie',
        'local',
        'statut',
        'longitude',
        'latitude',
        'photos',
        'image'

    ];
    public function activites()
    {
        return $this->hasMany(Activite::class);
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function feedbacks()
    {
        return $this->hasMany(Feedback::class);
    }

    // Accessor: always return status as uppercase to the frontend (PLANIFIER, EN_COURS, CLOTURE)
    public function getStatutAttribute($value)
    {
        if (!$value) {
            return $value;
        }
        $upper = strtoupper($value);
        if ($upper === 'CLOTURER' || $upper === 'TERMINER' || $upper === 'CLOTURE') {
            return 'CLOTURE';
        }
        return $upper;
    }

    // Mutator: always normalize status to lowercase for consistency in DB (planifier, en_cours, cloturer)
    public function setStatutAttribute($value)
    {
        if (!$value) {
            $this->attributes['statut'] = null;
            return;
        }
        $lower = strtolower($value);
        if ($lower === 'cloture' || $lower === 'cloturer' || $lower === 'terminer') {
            $this->attributes['statut'] = 'cloturer';
        } else {
            $this->attributes['statut'] = $lower;
        }
    }

}
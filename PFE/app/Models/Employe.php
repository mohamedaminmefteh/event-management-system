<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employe extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'prenom',
        'date_de_naissance',
        'telephone',
        'mail',
        'local',
        'departement',
        'situation',
        'statut',
        'password',
    ];

    public function reservations()
{
    return $this->hasMany(Reservation::class);
}

public function feedbacks()
{
    return $this->hasMany(Feedback::class);
}
}
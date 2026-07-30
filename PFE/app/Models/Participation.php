<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Participation extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom_participant',
        'event',
        'date_participation',
        'status',
        'local',
        'nombreFamille',
    ];

    protected $casts = [
        'date_participation' => 'date',
    ];
}

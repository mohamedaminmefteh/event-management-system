<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    use HasFactory;

    protected $table = 'feedbacks';

    protected $fillable = [
        'evenement_id',
        'employe_id',
        'rating',
        'commentaire',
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

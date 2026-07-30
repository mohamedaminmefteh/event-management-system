<?php

namespace App\Http\Controllers;

use App\Models\Evenement;
use App\Models\Activite;
use Illuminate\Http\Request;


class ActiviteController extends Controller
{
    public function store(Request $request, $id)
    {
        $request->validate([
            'activites' => 'required|array',
            'activites.*.heure_debut' => 'required|date_format:H:i',
            'activites.*.heure_fin' => 'required|date_format:H:i',
            'activites.*.details' => 'nullable|string',
        ]);

        // Validation personnalisée: heure_fin > heure_debut
        foreach ($request->activites as $index => $act) {
            $debut = strtotime($act['heure_debut']);
            $fin = strtotime($act['heure_fin']);
            
            if ($fin <= $debut) {
                return response()->json([
                    'message' => 'Validation échouée',
                    'errors' => ["activites.$index.heure_fin" => ['L\'heure de fin doit être après l\'heure de début']]
                ], 422);
            }
        }

        $evenement = Evenement::findOrFail($id);

        foreach ($request->activites as $act) {
            $evenement->activites()->create($act);
        }

        return response()->json(['message' => 'Activités ajoutées avec succès'], 201);
    }
}

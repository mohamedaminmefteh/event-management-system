<?php

namespace App\Http\Controllers;

use App\Models\Participation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ParticipationController extends Controller
{
    // Get all participations
    public function getAll()
    {
        return response()->json(Participation::all());
    }

    public function create(Request $request)
    {
        $validatedData = $request->validate([
            'nom_participant' => 'required|string|max:255',
            'event' => 'required|string|max:255',
            'date_participation' => 'required|date',
            'status' => 'required|in:Confirmer,En attente,annulé',
            'local' => 'required|string|max:255',  // Nouveau champ
            'nombreFamille' => 'required|integer|min:1' // Nouveau champ
        ]);

        $validatedData['date_participation'] = date('Y-m-d', strtotime($validatedData['date_participation']));

        DB::beginTransaction();

        try {
            $participation = Participation::create($validatedData);

            DB::commit();

            return response()->json([
                'message' => 'Participation ajoutée avec succès',
                'participation' => $participation
            ], 201);
        } catch (\Exception $e) {
            DB::rollback();

            return response()->json([
                'message' => 'Une erreur est survenue lors de l’ajout de la participation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Get a participation by its ID
    public function getById($id)
    {
        $participation = Participation::find($id);

        if (!$participation) {
            return response()->json(['message' => 'Participation not found'], 404);
        }

        return response()->json($participation);
    }

    // Update a participation by its ID
    public function update(Request $request, $id)
    {
        $participation = Participation::find($id);

        if (!$participation) {
            return response()->json(['message' => 'Participation not found'], 404);
        }

        // Validate and update the participation with the provided data, including new fields
        $validatedData = $request->validate([
            'nom_participant' => 'required|string|max:255',
            'event' => 'required|string|max:255',
            'date_participation' => 'required|date',
            'status' => 'required|in:Confirmer,En attente,annulé',
            'local' => 'required|string|max:255',  // Nouveau champ
            'nombreFamille' => 'required|integer|min:1' // Nouveau champ
        ]);

        $validatedData['date_participation'] = date('Y-m-d', strtotime($validatedData['date_participation']));

        $participation->update($validatedData);

        return response()->json($participation);
    }

    // Delete a participation by its ID
    public function delete($id)
    {
        $participation = Participation::find($id);

        if (!$participation) {
            return response()->json(['message' => 'Participation not found'], 404);
        }

        $participation->delete();
        return response()->json(['message' => 'Participation deleted successfully']);
    }
}

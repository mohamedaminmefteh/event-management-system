<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use App\Models\Evenement;
use App\Models\Reservation;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'evenement_id' => 'required|exists:evenements,id',
                'employe_id' => 'required|exists:employes,id',
                'rating' => 'required|integer|min:1|max:5',
                'commentaire' => 'nullable|string',
            ]);

            $evenement = Evenement::findOrFail($validated['evenement_id']);

            if (!in_array(mb_strtolower($evenement->statut), ['terminer', 'terminé', 'cloturer', 'cloturé', 'cloture'])) {
                return response()->json([
                    'message' => 'Le feedback est disponible uniquement après la clôture de l\'événement.',
                ], 403);
            }

            $reservation = Reservation::where('evenement_id', $validated['evenement_id'])
                ->where('employe_id', $validated['employe_id'])
                ->where('statut', 'CONFIRMEE')
                ->first();

            if (!$reservation) {
                return response()->json([
                    'message' => 'Vous devez avoir une réservation confirmée pour laisser un feedback.',
                ], 403);
            }

            $exists = Feedback::where('evenement_id', $validated['evenement_id'])
                ->where('employe_id', $validated['employe_id'])
                ->exists();

            if ($exists) {
                return response()->json([
                    'message' => 'Vous avez déjà laissé un feedback pour cet événement.',
                ], 409);
            }

            $feedback = Feedback::create($validated);

            return response()->json(['message' => 'Feedback enregistré', 'feedback' => $feedback], 201);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur lors de l\'enregistrement du feedback', 'error' => $e->getMessage()], 500);
        }
    }

    public function getByEvenement($evenement_id)
    {
        $feedbacks = Feedback::where('evenement_id', $evenement_id)->with('employe')->get();
        return response()->json($feedbacks);
    }

    public function checkEligibility($evenement_id, $employe_id)
    {
        $evenement = Evenement::find($evenement_id);

        if (!$evenement) {
            return response()->json(['message' => 'Événement non trouvé'], 404);
        }

        $isTermine = in_array(mb_strtolower($evenement->statut), ['terminer', 'terminé', 'cloturer', 'cloturé', 'cloture']);
        $hasConfirmedReservation = Reservation::where('evenement_id', $evenement_id)
            ->where('employe_id', $employe_id)
            ->where('statut', 'CONFIRMEE')
            ->exists();
        $hasFeedback = Feedback::where('evenement_id', $evenement_id)
            ->where('employe_id', $employe_id)
            ->exists();

        return response()->json([
            'can_give_feedback' => $isTermine && $hasConfirmedReservation && !$hasFeedback,
            'evenement_termine' => $isTermine,
            'reservation_confirmee' => $hasConfirmedReservation,
            'deja_feedback' => $hasFeedback,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\Evenement;
use App\Models\Employe;
use App\Models\Feedback;
use Illuminate\Http\Request;
use App\Mail\ReservationCancelled;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;


class ReservationController extends Controller
{
    private function countParticipantsForReservation(Reservation $reservation): int
    {
        $count = 1;

        if (
            (!empty($reservation->prenom_partenaire) || !empty($reservation->nom_partenaire))
            || !empty($reservation->cin_partenaire)
        ) {
            $count += 1;
        }

        if (!empty($reservation->nombre_enfants)) {
            $count += (int) $reservation->nombre_enfants;
        }

        return $count;
    }

    private function countParticipantsForEvenement(int $evenementId): int
    {
        $reservations = Reservation::where('evenement_id', $evenementId)
            ->where('statut', 'CONFIRMEE')
            ->get();

        $total = 0;
        foreach ($reservations as $reservation) {
            $total += $this->countParticipantsForReservation($reservation);
        }

        return $total;
    }

    private function isEvenementTermine(?Evenement $evenement): bool
    {
        if (!$evenement) {
            return false;
        }

        $statutNormalise = mb_strtolower($evenement->statut);
        return in_array($statutNormalise, ['terminer', 'terminé', 'cloturer', 'cloturé', 'cloture', 'en_cours']);
    }

    private function enrichReservationWithFeedbackInfo(Reservation $reservation): array
    {
        $data = $reservation->toArray();
        $evenement = $reservation->evenement;
        $hasFeedback = Feedback::where('evenement_id', $reservation->evenement_id)
            ->where('employe_id', $reservation->employe_id)
            ->exists();

        $data['can_give_feedback'] = $this->isEvenementTermine($evenement)
            && $reservation->statut === 'CONFIRMEE'
            && !$hasFeedback;
        $data['deja_feedback'] = $hasFeedback;

        return $data;
    }
    // Lister toutes les réservations
    public function getAll()
    {
        return response()->json(Reservation::with(['evenement', 'employe'])->get());
    }

    // Réserver une place à un événement
    public function reserver(Request $request)
    {
        $validatedData = $request->validate([
            'evenement_id'    => 'required|exists:evenements,id',
            'employe_id'      => 'required|exists:employes,id',
            'avec_famille'    => 'sometimes|boolean',
            'prenom_partenaire' => 'nullable|string',
            'nom_partenaire' => 'nullable|string',
            'cin_partenaire'  => 'nullable|string|max:20',
            'nombre_enfants'  => 'nullable|integer|min:0',
            'ages_enfants'    => 'nullable|array',
            'ages_enfants.*'  => 'nullable|integer|min:0',
            'statut'          => 'sometimes|string|max:50',
        ]);

        // Vérifier si la réservation existe déjà
        $exists = Reservation::where('evenement_id', $validatedData['evenement_id'])
            ->where('employe_id', $validatedData['employe_id'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Vous avez déjà réservé cet événement.'], 409);
        }

        // Vérifier la capacité de l'événement (participants, pas seulement réservations)
        $evenement = Evenement::find($validatedData['evenement_id']);
        $participantsActuels = $this->countParticipantsForEvenement($evenement->id);

        $tempReservation = new Reservation($validatedData);
        $nouveauxParticipants = $this->countParticipantsForReservation($tempReservation);

        if (($participantsActuels + $nouveauxParticipants) > $evenement->capacite) {
            return response()->json(['message' => 'Capacité maximale atteinte pour cet événement.'], 403);
        }

        $validatedData['statut'] = $validatedData['statut'] ?? 'CONFIRMEE';

        $reservation = Reservation::create($validatedData);

        return response()->json([
            'message' => 'Réservation effectuée avec succès.',
            'reservation' => $reservation
        ], 201);
    }

    // Annuler une réservation
    public function annuler(Request $request)
    {
        $validatedData = $request->validate([
            'evenement_id' => 'required|exists:evenements,id',
            'employe_id'   => 'required|exists:employes,id',
            'motif'        => 'nullable|string|max:500',
        ]);

        $reservation = Reservation::where('evenement_id', $validatedData['evenement_id'])
            ->where('employe_id', $validatedData['employe_id'])
            ->first();

        if (!$reservation) {
            return response()->json(['message' => 'Réservation non trouvée.'], 404);
        }

        $employe = Employe::find($validatedData['employe_id']);
        $evenement = Evenement::find($validatedData['evenement_id']);

        // Envoyer un email de confirmation d'annulation
        if ($employe && $evenement) {
            try {
                $motif = $validatedData['motif'] ?? 'Annulation par l\'employé';
                Mail::to($employe->mail)->send(new ReservationCancelled($employe, $evenement, $motif));
            } catch (\Exception $e) {
                Log::error('Erreur lors de l\'envoi de l\'email d\'annulation: ' . $e->getMessage());
            }
        }

        $reservation->delete();

        return response()->json([
            'message' => 'Réservation annulée avec succès.',
            'evenement' => $evenement->titre,
            'date' => $evenement->date_debut
        ]);
    }

    // Lister les réservations d'un employé
    public function getByEmploye($employe_id)
    {
        $reservations = Reservation::where('employe_id', $employe_id)
            ->with('evenement')
            ->get()
            ->map(fn ($reservation) => $this->enrichReservationWithFeedbackInfo($reservation));

        return response()->json($reservations);
    }

    // Lister les réservations d'un événement
    public function getByEvenement($evenement_id)
    {
        $reservations = Reservation::where('evenement_id', $evenement_id)->with('employe')->get();
        return response()->json($reservations);
    }

    public function getEvenementsComplets()
    {
        $evenementsComplets = [];
        $evenements = Evenement::all();

        foreach ($evenements as $evenement) {
            if ($this->countParticipantsForEvenement($evenement->id) >= $evenement->capacite) {
                $evenementsComplets[] = $evenement;
            }
        }

        return response()->json($evenementsComplets);
    }

    public function getStats()
    {
        // Nombre total de réservations
        $totalReservations = Reservation::count();

        // Nombre de réservations ce mois-ci (basé sur created_at)
        $reservationsThisMonth = Reservation::whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();

        $participants = 0;
        $totalPartenaires = 0;
        $totalEnfants = 0;

        // Compter les participants des réservations confirmées
        $reservations = Reservation::where('statut', 'CONFIRMEE')->get();
        foreach ($reservations as $reservation) {
            $participants += 1; // l'employé
            // Partenaire
            if (
                (!empty($reservation->prenom_partenaire) || !empty($reservation->nom_partenaire))
                || !empty($reservation->cin_partenaire)
            ) {
                $participants += 1;
                $totalPartenaires += 1;
            }
            // Enfants
            if (!empty($reservation->nombre_enfants)) {
                $participants += (int)$reservation->nombre_enfants;
                $totalEnfants += (int)$reservation->nombre_enfants;
            }
        }

        // Nombre moyen de participants par événement
        $totalEvenements = Evenement::count();
        $avgParticipants = $totalEvenements > 0 ? round($participants / $totalEvenements, 2) : 0;

        // Taux de remplissage moyen des événements (%)
        $capaciteTotale = Evenement::sum('capacite');
        $tauxRemplissage = $capaciteTotale > 0 ? round(($participants / $capaciteTotale) * 100, 2) : 0;

        return response()->json([
            'total_reservations' => $totalReservations,
            'reservations_ce_mois' => $reservationsThisMonth,
            'total_participants' => $participants,
            'total_partenaires' => $totalPartenaires,
            'total_enfants' => $totalEnfants,
            'moyenne_participants_par_evenement' => $avgParticipants,
            'taux_remplissage_moyen_evenements' => $tauxRemplissage . ' %',
        ]);
    }

    public function updateFamille(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'evenement_id' => 'required|exists:evenements,id',
                'employe_id' => 'required|exists:employes,id',
                'nombre_enfants' => 'nullable|integer|min:0',
                'ages_enfants'   => 'nullable|array',
                'ages_enfants.*' => 'nullable|integer|min:0',
                'prenom_partenaire' => 'nullable|string',
                'nom_partenaire'    => 'nullable|string',
                'cin_partenaire'    => 'nullable|string|max:20',
            ]);

            $reservation = Reservation::where('evenement_id', $validatedData['evenement_id'])
                ->where('employe_id', $validatedData['employe_id'])
                ->first();

            if (!$reservation) {
                return response()->json(['message' => 'Réservation non trouvée.'], 404);
            }

            // Mise à jour des enfants si fourni
            if ($request->has('nombre_enfants')) {
                $reservation->nombre_enfants = $validatedData['nombre_enfants'];
            }
            if ($request->has('ages_enfants')) {
                $reservation->ages_enfants = $validatedData['ages_enfants'];
            }

            // Mise à jour du partenaire si fourni
            if ($request->has('prenom_partenaire')) {
                $reservation->prenom_partenaire = $validatedData['prenom_partenaire'];
            }
            if ($request->has('nom_partenaire')) {
                $reservation->nom_partenaire = $validatedData['nom_partenaire'];
            }
            if ($request->has('cin_partenaire')) {
                $reservation->cin_partenaire = $validatedData['cin_partenaire'];
            }

            $reservation->save();

            return response()->json([
                'message' => 'Informations famille/partenaire mises à jour avec succès.',
                'reservation' => $reservation
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur lors de la mise à jour : ' . $e->getMessage()], 500);
        }
    }
}

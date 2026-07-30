<?php

namespace App\Http\Controllers;

use App\Models\Evenement;
use App\Models\Employe;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Mail\EvenementCreated;
use App\Mail\EvenementModified;
use Illuminate\Support\Facades\Mail;
use App\Mail\EvenementMapLink;


class EvenementController extends Controller
{
       public function getAll()
    {
        $evenements = Evenement::with('activites','reservations')->orderBy('id', 'desc')->get();
        return response()->json($evenements);
    }

    // Create a new event
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date',
            'lieu' => 'required',
            'local' => 'sometimes',
            'capacite' => 'required|integer|min:1',
            'statut' => 'required|in:Planifier,en_cours,cloture,PLANIFIER,EN_COURS,CLOTURE,planifier,cloturer,CLOTURER',
            'categorie' => 'required',
        ]);

        // Set default status if not provided
        $validatedData['statut'] = $validatedData['statut'] ?? 'Planifier';
        
        // Format dates
        $validatedData['date_debut'] = date('Y-m-d H:i:s', strtotime($validatedData['date_debut']));
        $validatedData['date_fin'] = date('Y-m-d H:i:s', strtotime($validatedData['date_fin']));

            if ($request->hasFile('image')) {
        $path = $request->file('image')->store('events', 'public');
        $validatedData['image'] = $path;
    }


        DB::beginTransaction();

        try {
            $employes = Employe::all();

            $evenement = Evenement::create($validatedData);
                    $confirmationUrl = url('/evenements/' . $evenement->id . '/confirmer');

            // Envoyer l'email à tous les employés
           // foreach ($employes as $employe) {
                Mail::to('mohamedaminmefteh63@gmail.com')->send(new EvenementCreated($evenement, $confirmationUrl));
            

            DB::commit();

            return response()->json([
                'message' => 'Événement créé avec succès',
                'evenement' => $evenement
            ], 201);
        } catch (\Exception $e) {
            DB::rollback();

            return response()->json([
                'message' => 'Une erreur est survenue lors de la création de l’événement',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Get an event by its ID
    public function getById($id)
    {
        $evenement = Evenement::find($id);
        
        if (!$evenement) {
            return response()->json(['message' => 'Événement not found'], 404);
        }
        
        return response()->json($evenement);
    }

    // Update an event by its ID
    public function update(Request $request, $id)
    {
        $evenement = Evenement::find($id);

        if (!$evenement) {
            return response()->json(['message' => 'Événement not found'], 404);
        }

        $validatedData = $request->validate([
            'titre' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'date_debut' => 'sometimes|date',
            'date_fin' => 'sometimes|date|after_or_equal:date_debut',
            'local' => 'sometimes',
            'lieu' => 'sometimes|string',
            'capacite' => 'sometimes|integer|min:1',
            'statut' => 'sometimes|in:Planifier,en_cours,cloture,PLANIFIER,EN_COURS,CLOTURE,planifier,cloturer,CLOTURER',
            'categorie' => 'sometimes',
       ]);

        DB::beginTransaction();

        try {
            $evenement->update($validatedData);

            $confirmationUrl = url('/evenements/' . $evenement->id . '/confirmer');

            // Envoyer l’email à tous les employés (comme la création)
            // foreach ($employes as $employe) {
                Mail::to('mohamedaminmefteh63@gmail.com')->send(new EvenementModified($evenement, $confirmationUrl));
            // }

            DB::commit();

            return response()->json($evenement);
        } catch (\Exception $e) {
            DB::rollback();

            return response()->json([
                'message' => 'Une erreur est survenue lors de la modification de l’événement',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Delete an event by its ID
    public function delete($id)
    {
        $evenement = Evenement::find($id);

        if (!$evenement) {
            return response()->json(['message' => 'Événement not found'], 404);
        }

        $evenement->delete();
        return response()->json(['message' => 'Événement supprimé avec succès']);
    }

    // Replace event with ID 1
    public function remplacer()
    {
        DB::beginTransaction();

        try {
            Evenement::where('id', 1)->delete();

            $evenement = new Evenement();
            $evenement->id = 1;
            $evenement->titre = "Nouvel événement";
            $evenement->description = "Description mise à jour";
            $evenement->date_debut = now();
            $evenement->date_fin = now()->addHours(2);
            $evenement->lieu = "Sfax";
            $evenement->local = "Sfax";
            $evenement->capacite = 100;
            $evenement->statut = "Planifier";
            $evenement->categorie = "general";
            $evenement->save();

            DB::commit();

            return response()->json([
                'message' => 'Événement remplacé avec succès à ' . $evenement->local,
                'evenement' => $evenement
            ]);
        } catch (\Exception $e) {
            DB::rollback();

            return response()->json([
                'message' => 'Une erreur est survenue lors du remplacement de l’événement',
                'error' => $e->getMessage()
            ], 500);
        }
    }

      public function updateLocation(Request $request, $id)
{
    $request->validate([
        'latitude' => 'required',
        'longitude' => 'required',
    ]);

    $evenement = Evenement::find($id);

    if (!$evenement) {
        return response()->json(['message' => 'Événement non trouvé'], 404);
    }

    $evenement->latitude = (string) $request->latitude;
    $evenement->longitude = (string) $request->longitude;
    $evenement->save();

    // foreach ($employes as $employe) {
    Mail::to('mohamedaminmefteh63@gmail.com')->send(new EvenementMapLink($evenement));
    // }

    return response()->json([
        'message' => 'Position de l’événement mise à jour avec succès',
        'evenement' => $evenement
    ]);
}

public function uploadPhotos(Request $request, $id)
{
    $request->validate([
        'photos.*' => 'required|image', // Validation des fichiers
    ]);

    $evenement = Evenement::find($id);

    if (!$evenement) {
        return response()->json(['message' => 'Événement non trouvé'], 404);
    }

    $uploadedPhotos = [];

    foreach ($request->file('photos') as $photo) {
        $path = $photo->store('evenements/photos', 'public'); // Stocker les fichiers dans le dossier public
        $uploadedPhotos[] = $path;
    }

    // Exemple : Sauvegarder les chemins des photos dans une colonne JSON ou une table séparée
    $evenement->photos = json_encode($uploadedPhotos);
    $evenement->save();

    return response()->json([
        'message' => 'Photos téléchargées avec succès',
        'photos' => $uploadedPhotos,
    ]);
}

public function getPhotos($id)
{
    $evenement = Evenement::find($id);

    if (!$evenement) {
        return response()->json(['message' => 'Événement non trouvé'], 404);
    }

    $photos = $evenement->photos ? json_decode($evenement->photos, true) : [];

    return response()->json([
        'message' => 'Photos récupérées avec succès',
        'photos' => $photos ?? [],
    ]);
}

public function uploadImage(Request $request)
{
    $request->validate([
        'image' => 'required|image|max:2048',
        'event_id' => 'required|exists:evenements,id'
    ]);

    $event = Evenement::findOrFail($request->event_id);

    if ($request->hasFile('image')) {
        $file = $request->file('image');
        $path = $file->store('events', 'public');
        $event->image = $path;
        $event->save();

        return response()->json([
            'message' => 'Image enregistrée',
            'image_url' => asset('storage/' . $path)
        ]);
    }

    return response()->json(['message' => 'Aucune image envoyée'], 400);
}


public function getStats()
{

    // Nombre total d'événements (avec une date_debut renseignée)
    $total = Evenement::whereNotNull('date_debut')->count();

    // Nombre d'événements dont la date_debut est dans le mois en cours
    $thisMonth = Evenement::whereYear('date_debut', now()->year)
        ->whereMonth('date_debut', now()->month)
        ->count();

    return response()->json([
        'total_evenements' => $total,
        'evenements_ce_mois' => $thisMonth,
    ]);
}

public function getTauxRemplissage()
{
    // Récupérer tous les événements avec leurs réservations en une seule requête
    $evenements = Evenement::with('reservations')->get();
    $result = [];

    foreach ($evenements as $evenement) {
        $participants = 0;
        foreach ($evenement->reservations as $reservation) {
            $participants += 1; // employé
            if (
                (!empty($reservation->prenom_partenaire) || !empty($reservation->nom_partenaire))
                || !empty($reservation->cin_partenaire)
            ) {
                $participants += 1;
            }
            if (!empty($reservation->nombre_enfants)) {
                $participants += (int)$reservation->nombre_enfants;
            }
        }

        $taux = $evenement->capacite > 0
            ? round(($participants / $evenement->capacite) * 100, 2)
            : 0;

        $result[] = [
            'evenement_id' => $evenement->id,
            'titre' => $evenement->titre,
            'capacite' => $evenement->capacite,
            'participants' => $participants,
            'taux_remplissage' => $taux . ' %',
        ];
    }

    return response()->json($result);
}
}

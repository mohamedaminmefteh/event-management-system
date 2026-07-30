<?php

namespace App\Http\Controllers;

use App\Models\Evenement;
use App\Models\Employe;
use App\Mail\EventCreatedMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class EmailController extends Controller
{
    public function sendEmail(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'lieu' => 'required',
            'local' => 'sometimes',
            'capacite' => 'required|integer|min:1',
            'statut' => 'required|in:planifier,en_cours,terminer',
            'categorie' => 'sometimes|string',
        ]);

        $event = Evenement::create($validated);

        // Envoyer l'email à tous les employés
        try {
            $employes = \App\Models\Employe::all();
            foreach ($employes as $employe) {
                Mail::to($employe->mail)->send(new EventCreatedMail($event));
            }
        } catch (\Exception $e) {
            \Log::error('Erreur lors de l\'envoi du mail : ' . $e->getMessage());
        }

        return response()->json(['message' => 'Événement créé et email envoyé.', 'evenement' => $event], 201);
    }
}

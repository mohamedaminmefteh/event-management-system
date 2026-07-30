<?php

namespace App\Http\Controllers;

use App\Models\Employe;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Mail\EmployeCreated;
use Illuminate\Support\Facades\Mail;

class EmployeController extends Controller
{
    // Get all employees
    public function getAll()
    {
        return response()->json(Employe::all());
    }

    // Create a new employee
        public function store(Request $request)
        {
            $validatedData = $request->validate([
                'nom' => 'required|string',
                'prenom' => 'required|string',
                'date_de_naissance' => 'required|date',
                'telephone' => 'required|string|max:20',
                'mail' => 'required|email',
                'local' => 'required|string|max:100',
                'departement' => 'required|string|max:100',
                'situation' => 'required|string|max:50',
                'statut' => 'required|in:actif,en conge,termine',
                'password' => 'required|string|min:8', 
            ]);

            try {
                $employe = Employe::create($validatedData);

            $keycloakUser = [
            'username' => $employe->mail,
            'email' => $employe->mail,
            'enabled' => true,
            'firstName' => $employe->prenom,
            'lastName' => $employe->nom,
            'credentials' => [
                [
                    'type' => 'password',
                    'value' => $request->input('password'),
                    'temporary' => true
                ]
            ]
        ];

        // Remplacez ces variables par vos valeurs Keycloak
        $keycloakUrl = 'http://localhost:8180/auth/admin/realms/PFE/users';
        $accessToken = $this->getKeycloakAccessToken();

        $response = \Illuminate\Support\Facades\Http::withToken($accessToken)
            ->post($keycloakUrl, $keycloakUser);

        if ($response->failed()) {
            return response()->json([
                'message' => 'Employé créé localement mais erreur lors de la création dans Keycloak',
                'employe' => $employe,
                'keycloak_error' => $response->json()
            ], 201);
        }
try {
    Mail::to($employe->mail)->send(new EmployeCreated($employe, $request->input('password')));
} catch (\Exception $e) {
    \Log::error('Erreur lors de l’envoi du mail : ' . $e->getMessage());
}


                return response()->json([
                    'message' => 'Employé créé avec succès',
                    'employe' => $employe
                ], 201);
            } catch (\Exception $e) {
                return response()->json([
                    'message' => 'Une erreur est survenue lors de la création de l’employé',
                    'error' => $e->getMessage()
                ], 500);
            }
        }

    // Get an employee by its ID
    public function getById($id)
    {
        try {
            $employe = Employe::findOrFail($id); // Utilisation de findOrFail ici
            return response()->json($employe);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Employé non trouvé'], 404);
        }
    }

    // Update an employee by its ID
    public function update(Request $request, $id)
    {
        try {
            $employe = Employe::findOrFail($id); // Utilisation de findOrFail ici
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Employé non trouvé'], 404);
        }

        $validatedData = $request->validate([
            'nom' => 'sometimes|string|max:255',
            'prenom' => 'sometimes|string|max:255',
            'date_de_naissance' => 'sometimes|date',
            'telephone' => 'sometimes|string|max:20',
            'mail' => 'sometimes|email|max:255',
            'local' => 'sometimes|string|max:100',
            'departement' => 'sometimes|string|max:100',
            'situation' => 'sometimes|string|max:50',
            'statut' => 'sometimes|in:actif,en conge,termine', // Correction ici
        ]);

        $employe->update($validatedData);

        return response()->json([
            'message' => 'Employé mis à jour avec succès',
            'employe' => $employe
        ]);
    }

    // Delete an employee by its ID
    public function delete($id)
    {
        try {
            $employe = Employe::findOrFail($id); // Utilisation de findOrFail ici
            $employe->delete();
            return response()->json(['message' => 'Employé supprimé avec succès']);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Employé non trouvé'], 404);
        }
    }

    // Remplacer l'employé avec l'ID 1
    public function remplacer()
    {
        DB::beginTransaction();

        try {
            Employe::where('id', 1)->delete();

            $employe = new Employe();
            $employe->id = 1;
            $employe->nom = "Dupont";
            $employe->prenom = "Jean";
            $employe->date_de_naissance = "1985-01-01";
            $employe->telephone = "0600000000";
            $employe->mail = "jean.dupont@example.com";
            $employe->local = "Lyon";
            $employe->departement = "Rhône";
            $employe->situation = "Marié";
            $employe->statut = "actif"; // Correction du statut ici
            $employe->save();

            DB::commit();

            return response()->json([
                'message' => 'Employé remplacé avec succès',
                'employe' => $employe
            ]);
        } catch (\Exception $e) {
            DB::rollback();

            return response()->json([
                'message' => 'Une erreur est survenue lors du remplacement de l’employé',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    private function getKeycloakAccessToken()
{
    $tokenUrl = 'http://localhost:8180/auth/realms/PFE/protocol/openid-connect/token';
    $clientId = 'asm';
    $clientSecret = 'K4JcdyUYTazUxLzj6bdza7eol3EOwjTb'; // Retirez cette ligne si non nécessaire
    $username = 'admin';
    $password = '0000';

    $response = \Illuminate\Support\Facades\Http::asForm()->post($tokenUrl, [
        'grant_type' => 'password',
        'client_id' => $clientId,
        'client_secret' => $clientSecret, // Retirez si non nécessaire
        'username' => $username,
        'password' => $password,
    ]);

    if ($response->failed()) {
        throw new \Exception('Erreur lors de la récupération du token Keycloak');
    }

    return $response->json()['access_token'];
}
public function getUserByMail($email)
{
    $employe = Employe::where('mail', $email)->first();
    if (!$employe) {
        return response()->json(['message' => 'Employé non trouvé'], 404);
    }
    return response()->json($employe);
}
}

<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;
use App\Models\Evenement;
use App\Models\Employe;
use App\Models\Reservation;
use App\Models\Feedback;
use App\Models\Participation;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Http;

class VerificationTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        // Fake all mails to avoid actual mail sending
        Mail::fake();
        // Fake all external HTTP requests (like Keycloak)
        Http::fake([
            'http://localhost:8180/*' => Http::response(['access_token' => 'fake_token', 'id' => 'fake_user_id'], 200),
        ]);
    }

    /**
     * Helper to create a dummy employee.
     */
    private function createEmployee($mail = 'test.employee@example.com')
    {
        return Employe::create([
            'nom' => 'Doe',
            'prenom' => 'John',
            'date_de_naissance' => '1990-01-01',
            'telephone' => '1234567890',
            'mail' => $mail,
            'local' => 'Sfax',
            'departement' => 'IT',
            'situation' => 'celibataire',
            'statut' => 'actif',
            'password' => 'password123'
        ]);
    }

    /**
     * Helper to create a dummy event.
     */
    private function createEvent($title = 'Test Event', $capacite = 10, $statut = 'planifier')
    {
        return Evenement::create([
            'titre' => $title,
            'description' => 'Event description',
            'date_debut' => now()->addDays(1)->format('Y-m-d H:i:s'),
            'date_fin' => now()->addDays(1)->addHours(2)->format('Y-m-d H:i:s'),
            'lieu' => 'Tunis',
            'local' => 'Tunis',
            'capacite' => $capacite,
            'statut' => $statut,
            'categorie' => 'professionnel',
            'photos' => json_encode(['photo1.jpg'])
        ]);
    }

    /*
     |--------------------------------------------------------------------------
     | 1. PARTICIPATIONS TESTS
     |--------------------------------------------------------------------------
     */

    public function test_participations_crud()
    {
        // 1.1 List empty/existing
        $response = $this->getJson('/api/participations');
        $response->assertStatus(200);

        // 1.2 Create
        $payload = [
            'nom_participant' => 'Alice Cooper',
            'event' => 'Rock Concert',
            'date_participation' => '2026-07-10',
            'status' => 'Confirmer',
            'local' => 'Paris',
            'nombreFamille' => 2
        ];
        $response = $this->postJson('/api/participation', $payload);
        $response->assertStatus(201)
                 ->assertJsonPath('participation.nom_participant', 'Alice Cooper');

        $participationId = $response->json('participation.id');

        // 1.3 Get By ID
        $response = $this->getJson("/api/participation/{$participationId}");
        $response->assertStatus(200)
                 ->assertJsonPath('nom_participant', 'Alice Cooper');

        // 1.4 Update
        $payload['nom_participant'] = 'Alice Cooper Updated';
        $response = $this->putJson("/api/participation/{$participationId}", $payload);
        $response->assertStatus(200)
                 ->assertJsonPath('nom_participant', 'Alice Cooper Updated');

        // 1.5 Delete
        $response = $this->deleteJson("/api/participation/{$participationId}");
        $response->assertStatus(200);

        // 1.6 Assert deleted
        $response = $this->getJson("/api/participation/{$participationId}");
        $response->assertStatus(404);
    }

    /*
     |--------------------------------------------------------------------------
     | 2. EVENEMENTS TESTS
     |--------------------------------------------------------------------------
     */

    public function test_evenements_crud_and_validation()
    {
        // Setup at least one employee so email can be sent when event is stored
        $this->createEmployee();

        // 2.1 Create with invalid date
        $payload = [
            'titre' => 'Conference X',
            'description' => 'Details',
            'date_debut' => '2026-07-20 10:00:00',
            'date_fin' => '2026-07-20 18:00:00',
            'lieu' => 'Tunis',
            'local' => 'Tunis',
            'capacite' => 50,
            'statut' => 'planifier',
            'categorie' => 'meeting'
        ];

        $response = $this->postJson('/api/evenements', $payload);
        $response->assertStatus(201);
        $eventId = $response->json('evenement.id');

        // 2.2 Get by ID
        $response = $this->getJson("/api/evenements/{$eventId}");
        $response->assertStatus(200)
                 ->assertJsonPath('titre', 'Conference X');

        // 2.3 Update with valid dates
        $updatePayload = [
            'titre' => 'Conference X Updated',
            'date_debut' => '2026-07-20 10:00:00',
            'date_fin' => '2026-07-20 12:00:00' // Valid
        ];
        $response = $this->putJson("/api/evenements/{$eventId}", $updatePayload);
        $response->assertStatus(200)
                 ->assertJsonPath('titre', 'Conference X Updated');

        // 2.4 Update with invalid dates (date_fin < date_debut)
        $invalidPayload = [
            'date_debut' => '2026-07-20 10:00:00',
            'date_fin' => '2026-07-20 09:00:00' // Invalid
        ];
        $response = $this->putJson("/api/evenements/{$eventId}", $invalidPayload);
        $response->assertStatus(422)
                 ->assertJsonValidationErrors(['date_fin']);

        // 2.5 Delete
        $response = $this->deleteJson("/api/evenements/{$eventId}");
        $response->assertStatus(200);
    }

    public function test_evenements_special_endpoints()
    {
        $event = $this->createEvent('Special Event');

        // 2.6 Stats
        $response = $this->getJson('/api/evenement/stats');
        $response->assertStatus(200)
                 ->assertJsonStructure(['total_evenements', 'evenements_ce_mois']);

        // 2.7 Taux Remplissage (check eager loading efficiency)
        $response = $this->getJson('/api/evenement/taux-remplissage');
        $response->assertStatus(200);

        // 2.8 Get Photos
        $response = $this->getJson("/api/evenements/{$event->id}/photos");
        $response->assertStatus(200)
                 ->assertJsonPath('message', 'Photos récupérées avec succès')
                 ->assertJsonStructure(['photos']);

        // 2.9 Replace (route order /evenements/remplacer)
        $response = $this->getJson('/api/evenements/remplacer');
        $response->assertStatus(200)
                 ->assertJsonPath('evenement.id', 1);

        // 2.10 Update Location
        $response = $this->putJson("/api/evenements/{$event->id}/localisation", [
            'latitude' => '36.8065',
            'longitude' => '10.1815'
        ]);
        $response->assertStatus(200)
                 ->assertJsonPath('evenement.latitude', '36.8065');
    }

    /*
     |--------------------------------------------------------------------------
     | 3. EMPLOYES TESTS
     |--------------------------------------------------------------------------
     */

    public function test_employes_endpoints()
    {
        // 3.1 Create Employee
        $payload = [
            'nom' => 'Smith',
            'prenom' => 'Anna',
            'date_de_naissance' => '1995-04-12',
            'telephone' => '0987654321',
            'mail' => 'anna.smith@example.com',
            'local' => 'Sfax',
            'departement' => 'HR',
            'situation' => 'celibataire',
            'statut' => 'actif',
            'password' => 'SecretPassword123'
        ];

        $response = $this->postJson('/api/employes', $payload);
        $response->assertStatus(201)
                 ->assertJsonPath('employe.nom', 'Smith');

        $empId = $response->json('employe.id');

        // 3.2 Get all
        $response = $this->getJson('/api/employes');
        $response->assertStatus(200);

        // 3.3 Get by ID
        $response = $this->getJson("/api/employes/{$empId}");
        $response->assertStatus(200)
                 ->assertJsonPath('prenom', 'Anna');

        // 3.4 Get by email
        $response = $this->getJson("/api/employes/mail/anna.smith@example.com");
        $response->assertStatus(200)
                 ->assertJsonPath('id', $empId);

        // 3.5 Update
        $response = $this->putJson("/api/employes/{$empId}", [
            'nom' => 'Smith Updated'
        ]);
        $response->assertStatus(200)
                 ->assertJsonPath('employe.nom', 'Smith Updated');

        // 3.6 Remplacer route
        $response = $this->postJson('/api/employes/remplacer');
        $response->assertStatus(200)
                 ->assertJsonPath('employe.id', 1);

        // 3.7 Delete
        $response = $this->deleteJson("/api/employes/{$empId}");
        $response->assertStatus(200);
    }

    /*
     |--------------------------------------------------------------------------
     | 4. RESERVATIONS TESTS
     |--------------------------------------------------------------------------
     */

    public function test_reservations_endpoints()
    {
        $employee = $this->createEmployee('booking.emp@example.com');
        $event = $this->createEvent('Booking Event', 2); // capacity of 2

        // 4.1 Create Reservation
        $payload = [
            'evenement_id' => $event->id,
            'employe_id' => $employee->id,
            'avec_famille' => true,
            'prenom_partenaire' => 'Jane',
            'nom_partenaire' => 'Doe',
            'cin_partenaire' => '98765432',
            'nombre_enfants' => 0
        ];

        $response = $this->postJson('/api/reservations/reserver', $payload);
        $response->assertStatus(201)
                 ->assertJsonPath('reservation.statut', 'CONFIRMEE');

        // 4.2 Duplicate booking error (409)
        $response = $this->postJson('/api/reservations/reserver', $payload);
        $response->assertStatus(409);

        // 4.3 Capacity limit test
        $employee2 = $this->createEmployee('booking2.emp@example.com');
        $payload2 = [
            'evenement_id' => $event->id,
            'employe_id' => $employee2->id,
            'avec_famille' => false
        ];
        $response = $this->postJson('/api/reservations/reserver', $payload2);
        $response->assertStatus(403)
                 ->assertJsonPath('message', 'Capacité maximale atteinte pour cet événement.');

        // 4.4 Get stats
        $response = $this->getJson('/api/reservations/stats');
        $response->assertStatus(200);

        // 4.5 Get Complet events
        $response = $this->getJson('/api/reservations/complets');
        $response->assertStatus(200);

        // 4.6 Get by employee
        $response = $this->getJson("/api/reservations/employe/{$employee->id}");
        $response->assertStatus(200);

        // 4.7 Get by event
        $response = $this->getJson("/api/reservations/evenement/{$event->id}");
        $response->assertStatus(200);

        // 4.8 Update famille info
        $updateFamillePayload = [
            'evenement_id' => $event->id,
            'employe_id' => $employee->id,
            'prenom_partenaire' => 'Jane Updated'
        ];
        $response = $this->putJson('/api/reservations/update-famille', $updateFamillePayload);
        $response->assertStatus(200)
                 ->assertJsonPath('reservation.prenom_partenaire', 'Jane Updated');

        // 4.9 Annuler Reservation (PUT method)
        $response = $this->putJson('/api/reservations/annuler', [
            'evenement_id' => $event->id,
            'employe_id' => $employee->id
        ]);
        $response->assertStatus(200)
                 ->assertJsonPath('message', 'Réservation annulée avec succès.');
    }

    /*
     |--------------------------------------------------------------------------
     | 5. FEEDBACKS TESTS
     |--------------------------------------------------------------------------
     */

    public function test_feedbacks_endpoints()
    {
        $employee = $this->createEmployee('feedback.emp@example.com');
        $event = $this->createEvent('Ended Event', 10, 'terminer');

        // Create a confirmed reservation first
        Reservation::create([
            'evenement_id' => $event->id,
            'employe_id' => $employee->id,
            'statut' => 'CONFIRMEE'
        ]);

        // 5.1 Check Eligibility
        $response = $this->getJson("/api/feedbacks/check/{$event->id}/{$employee->id}");
        $response->assertStatus(200)
                 ->assertJsonPath('can_give_feedback', true);

        // 5.2 Store Feedback
        $feedbackPayload = [
            'evenement_id' => $event->id,
            'employe_id' => $employee->id,
            'rating' => 5,
            'commentaire' => 'Excellent!'
        ];
        $response = $this->postJson('/api/feedbacks', $feedbackPayload);
        $response->assertStatus(201);

        // 5.3 Prevent double feedback
        $response = $this->postJson('/api/feedbacks', $feedbackPayload);
        $response->assertStatus(409);

        // 5.4 Get by event
        $response = $this->getJson("/api/feedbacks/evenement/{$event->id}");
        $response->assertStatus(200);
    }

    /*
     |--------------------------------------------------------------------------
     | 6. ACTIVITES TESTS
     |--------------------------------------------------------------------------
     */

    public function test_activites_endpoints()
    {
        $event = $this->createEvent('Event for Activities');

        // 6.1 Store activities with correct validation
        $payload = [
            'activites' => [
                [
                    'heure_debut' => '09:00',
                    'heure_fin' => '10:30',
                    'details' => 'Opening Ceremony'
                ]
            ]
        ];

        $response = $this->postJson("/api/evenements/{$event->id}/activites", $payload);
        $response->assertStatus(201);

        // 6.2 Validation fails if heure_fin <= heure_debut
        $invalidPayload = [
            'activites' => [
                [
                    'heure_debut' => '10:00',
                    'heure_fin' => '09:30',
                    'details' => 'Invalid Time'
                ]
            ]
        ];
        $response = $this->postJson("/api/evenements/{$event->id}/activites", $invalidPayload);
        $response->assertStatus(422)
                 ->assertJsonPath('message', 'Validation échouée');
    }

    /*
     |--------------------------------------------------------------------------
     | 7. SEND-EMAIL TEST
     |--------------------------------------------------------------------------
     */

    public function test_send_email_endpoint()
    {
        $this->createEmployee('email.receiver@example.com');

        $payload = [
            'titre' => 'Urgent meeting',
            'description' => 'Important updates',
            'date_debut' => '2026-07-15 10:00:00',
            'date_fin' => '2026-07-15 11:00:00',
            'lieu' => 'Salle B',
            'local' => 'Sfax',
            'capacite' => 10,
            'statut' => 'planifier',
            'categorie' => 'meeting'
        ];

        $response = $this->postJson('/api/send-email', $payload);
        $response->assertStatus(201);

        Mail::assertSent(\App\Mail\EventCreatedMail::class);
    }
}

<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ParticipationController;
use App\Http\Controllers\EvenementController;
use App\Http\Controllers\EmailController;
use App\Http\Controllers\EmployeController;
use App\Http\Controllers\ActiviteController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\FeedbackController;

//participations
Route::get('/participations', [ParticipationController::class, 'getAll']);
Route::post('/participations', [ParticipationController::class, 'create']);
Route::get('/participations/{id}', [ParticipationController::class, 'getById']);
Route::put('/participations/{id}', [ParticipationController::class, 'update']);
Route::delete('/participations/{id}', [ParticipationController::class, 'delete']);
Route::get('/participation/{id}', [ParticipationController::class, 'getById']);
Route::put('/participation/{id}', [ParticipationController::class, 'update']);
Route::delete('/participation/{id}', [ParticipationController::class, 'delete']);
Route::post('/participation', [ParticipationController::class, 'create']);

//events
Route::get('/evenements', [EvenementController::class, 'getAll']);
Route::post('/evenements', [EvenementController::class, 'store']);
Route::get('/evenement/stats', [EvenementController::class, 'getStats']);
Route::get('/evenement/taux-remplissage', [EvenementController::class, 'getTauxRemplissage']);
Route::post('/evenements/upload-image', [EvenementController::class, 'uploadImage']);
Route::get('/evenements/remplacer', [EvenementController::class, 'remplacer']);
Route::get('/evenements/{id}', [EvenementController::class, 'getById']);
Route::put('/evenements/{id}', [EvenementController::class, 'update']);
Route::delete('/evenements/{id}', [EvenementController::class, 'delete']);
Route::put('/evenements/{id}/localisation', [EvenementController::class, 'updateLocation']);
Route::post('/evenements/{id}/upload-photos', [EvenementController::class, 'uploadPhotos']);
Route::get('/evenements/{id}/photos', [EvenementController::class, 'getPhotos']);
Route::post('/evenements/update-statuts', [EvenementController::class, 'updateStatutsAutomatiquement']);

Route::get('/reservations', [ReservationController::class, 'getAll']);
Route::post('/reservations/reserver', [ReservationController::class, 'reserver']);
Route::put('/reservations/annuler', [ReservationController::class, 'annuler']);
Route::get('/reservations/complets', [ReservationController::class, 'getEvenementsComplets']);
Route::get('/reservations/stats', [ReservationController::class, 'getStats']);
Route::put('/reservations/update-famille', [ReservationController::class, 'updateFamille']);
Route::delete('/reservations/{id}', [ReservationController::class, 'annuler']);
Route::get('/reservations/employe/{employe_id}', [ReservationController::class, 'getByEmploye']);
Route::get('/reservations/evenement/{evenement_id}', [ReservationController::class, 'getByEvenement']);

//email
Route::post('/send-email', [EmailController::class, 'sendEmail']);

Route::post('/evenements/{id}/activites', [ActiviteController::class, 'store']);

Route::post('/feedbacks', [FeedbackController::class, 'store']);
Route::get('/feedbacks/evenement/{evenement_id}', [FeedbackController::class, 'getByEvenement']);
Route::get('/feedbacks/check/{evenement_id}/{employe_id}', [FeedbackController::class, 'checkEligibility']);

//employes
Route::prefix('employes')->group(function () {
    Route::get('/', [EmployeController::class, 'getAll']);
    Route::post('/', [EmployeController::class, 'store']);
    Route::post('/remplacer', [EmployeController::class, 'remplacer']);
    Route::get('/mail/{email}', [EmployeController::class, 'getUserByMail']);
    Route::get('{id}', [EmployeController::class, 'getById']);
    Route::put('{id}', [EmployeController::class, 'update']);
    Route::delete('{id}', [EmployeController::class, 'delete']);
});

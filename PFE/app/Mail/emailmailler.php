<?php

namespace App\Mail;

use App\Models\Evenement;
use App\Models\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EventCreatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public $event;

    /**
     * Crée une nouvelle instance de message.
     *
     * @param  \App\Models\Evenement  $event
     * @return void
     */
    public function __construct(Evenement $event)
    {
        $this->event = $event;
    }

    /**
     * Construire le message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->view('emails.event_created')
                    ->with([
                        'titre' => $this->event->titre,
                        'description' => $this->event->description,
                        'date_debut' => $this->event->date_debut,
                        'date_fin' => $this->event->date_fin,
                        'lieu' => $this->event->lieu,
                    ])
                    ->subject('Nouvel Événement Créé');
    }
}

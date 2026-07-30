<?php

namespace App\Mail;

use App\Models\Evenement;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EventCreatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public $event;

    public function __construct(Evenement $event)
    {
        $this->event = $event;
    }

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

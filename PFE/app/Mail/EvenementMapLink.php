<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EvenementMapLink extends Mailable
{
    use Queueable, SerializesModels;

    public $evenement;

    public function __construct($evenement)
    {
        $this->evenement = $evenement;
    }

    public function build()
    {
        return $this->subject('Emplacement de l\'événement')
            ->view('emails.evenement-map-link');
    }
}

<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EvenementModified extends Mailable
{
    use Queueable, SerializesModels;

    public $evenement;
    public $confirmationUrl;

    public function __construct($evenement, $confirmationUrl = null)
    {
        $this->evenement = $evenement;
        $this->confirmationUrl = $confirmationUrl;
    }

    public function build()
    {
        return $this->subject('Mise à jour de l’événement : ' . $this->evenement->titre)
            ->view('emails.evenement-modified');
    }
}

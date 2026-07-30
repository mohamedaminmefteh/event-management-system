<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EvenementCreated extends Mailable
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
        return $this->subject('Nouvel événement à confirmer')
            ->view('emails.evenement-created');
    }
}

<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ReservationCancelled extends Mailable
{
    use Queueable, SerializesModels;

    public $employe;
    public $evenement;
    public $motif;

    public function __construct($employe, $evenement, $motif)
    {
        $this->employe = $employe;
        $this->evenement = $evenement;
        $this->motif = $motif;
    }

    public function build()
    {
        return $this->subject('Annulation de réservation')
            ->view('emails.reservation-cancelled');
    }
}
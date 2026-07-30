<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EmployeCreated extends Mailable
{
    use Queueable, SerializesModels;

    public $employe;
    public $password;


    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($employe, $password)
    {
        $this->employe = $employe;
        $this->password = $password;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject('Votre compte a été créé')
            ->view('emails.employe-created');
    }
}

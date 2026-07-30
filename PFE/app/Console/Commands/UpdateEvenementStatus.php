<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class UpdateEvenementStatus extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'evenement:update-status';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Create a new command instance.
     *
     * @return void
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle()
    {
        $now = now();

        // Mettre à jour les événements "en cours"
        \App\Models\Evenement::where('date_debut', '<=', $now)
            ->where('date_fin', '>=', $now)
            ->where('statut', '!=', 'en_cours')
            ->update(['statut' => 'en_cours']);

        // Mettre à jour les événements "cloturer"
        \App\Models\Evenement::where('date_fin', '<', $now)
            ->where('statut', '!=', 'cloturer')
            ->update(['statut' => 'cloturer']);
            
        // (Optionnel) Remettre les événements futurs en "planifier"
        \App\Models\Evenement::where('date_debut', '>', $now)
            ->where('statut', '!=', 'planifier')
            ->update(['statut' => 'planifier']);

        $this->info('Statuts des événements mis à jour.');

        return 0;
    }
}

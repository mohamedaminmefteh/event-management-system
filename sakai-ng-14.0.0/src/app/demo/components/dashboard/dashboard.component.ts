import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Subscription } from 'rxjs';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { EventService } from '../../service/event.service';

interface Evenement {
    nom: string;
    local: string;
    date: Date;
    image: string;
}

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit, OnDestroy {

    items!: MenuItem[];

    evenements: Evenement[] = [];
    stats: { total_evenements: number, evenements_ce_mois: number } = { total_evenements: 0, evenements_ce_mois: 0 };
    reservationStats = {
    total_reservations: 0,
    reservations_ce_mois: 0,
    total_participants: 0,
    total_partenaires: 0,
    total_enfants: 0,
    moyenne_participants_par_evenement: 0,
    taux_remplissage_moyen_evenements: '0 %'
    };


    chartData: any;

    chartOptions: any;

    subscription!: Subscription;

    tauxRemplissageEvents: any[] = [];

    constructor(public layoutService: LayoutService, private http: HttpClient, private eventService: EventService) {
        this.subscription = this.layoutService.configUpdate$.subscribe(() => {
            this.initChart();
        });
    }

    ngOnInit() {
        this.initChart();
        this.items = [
            { label: 'Ajouter', icon: 'pi pi-fw pi-plus' },
            { label: 'Supprimer', icon: 'pi pi-fw pi-minus' }
        ];
        this.loadStats();
        this.loadReservationStats();
        this.loadEvents();
          this.loadTauxRemplissageEvents();



    }

    formatDate(date: Date): string {
        return date.toLocaleDateString('fr-TN', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    initChart() {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
        const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

        this.chartData = {
            labels: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet'],
            datasets: [
                {
                    label: 'Inscriptions Sfax',
                    data: [50, 80, 60, 70, 90, 100, 80],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--bluegray-700'),
                    borderColor: documentStyle.getPropertyValue('--bluegray-700'),
                    tension: .4
                },
                {
                    label: 'Inscriptions Tunis',
                    data: [30, 40, 20, 60, 70, 60, 50],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--green-600'),
                    borderColor: documentStyle.getPropertyValue('--green-600'),
                    tension: .4
                },
                {
                    label: 'Inscriptions Sousse',
                    data: [20, 30, 10, 50, 60, 40, 80],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--orange-600'),
                    borderColor: documentStyle.getPropertyValue('--orange-600'),
                    tension: .4
                }
            ]
        };

        this.chartOptions = {
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                }
            }
        };
    }

    ngOnDestroy() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }

    loadStats(): void {
  this.http.get<{ total_evenements: number, evenements_ce_mois: number }>('http://127.0.0.1:8000/api/evenement/stats')
    .subscribe({
      next: (data) => this.stats = data,
      error: () => this.stats = { total_evenements: 0, evenements_ce_mois: 0 }
    });
}

loadReservationStats(): void {
  this.http.get<any>('http://127.0.0.1:8000/api/reservations/stats')
    .subscribe({
      next: (data) => this.reservationStats = data,
      error: () => this.reservationStats = {
        total_reservations: 0,
        reservations_ce_mois: 0,
        total_participants: 0,
        total_partenaires: 0,
        total_enfants: 0,
        moyenne_participants_par_evenement: 0,
        taux_remplissage_moyen_evenements: '0 %'
      }
    });
}

  loadEvents(): void {
          this.eventService.getEvents().subscribe({
              next: (data:any) => {
                  this.evenements = data;
                  console.log('Événements chargés:', data);
              },
              error: (err: HttpErrorResponse) => {
                  console.error('Erreur lors du chargement:', err);
              }
          });
      }

      loadTauxRemplissageEvents(): void {
  this.http.get<any[]>('http://127.0.0.1:8000/api/evenement/taux-remplissage')
    .subscribe({
      next: (data) => this.tauxRemplissageEvents = data,
      error: () => this.tauxRemplissageEvents = []
    });
}



}

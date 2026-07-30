import {Component, OnInit} from '@angular/core';
import { EventService } from 'src/app/demo/service/event.service';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { FullCalendarComponent } from '@fullcalendar/angular'; // must go after others
import { PrimeNGConfig } from 'primeng/api';
import { MessageService } from 'primeng/api';
import { CalendarEvent } from 'src/app/models/calendar-event.model';
import { MenuItem } from 'primeng/api';


@Component({
    templateUrl: './app.calendar.component.html',
    styles: [`
        @media screen and (max-width: 960px) {
          :host ::ng-deep .fc-header-toolbar {
              display: flex;
              flex-wrap: wrap;
    
              .fc-dayGridMonth-button {
                  margin-top: 1rem;
              }
              .fc-timeGridWeek-button{
                  margin-top: 1rem;
              }
              .fc-timeGridDay-button{
                  margin-top: 1rem;
              }
          }
        }
    
        :host ::ng-deep {
          .fc.fc-theme-standard .fc-highlight {
              color: #ffffff;
              background: var(--fc-highlight-color, rgba(63, 81, 181, 0.12));
          }
          
          /* Styles pour p-dialog personnalisé */
          .custom-dialog .p-dialog-content {
              background-color: #f9fafb;
              border-radius: 1rem;
              padding: 1.5rem !important;
          }
    
          .custom-dialog .p-dialog-header {
              background-color: #6366F1;
              color: white;
              font-weight: 600;
              border-top-left-radius: 1rem;
              border-top-right-radius: 1rem;
              font-size: 1.25rem;
          }
    
          .event-detail {
              display: flex;
              flex-direction: column;
              gap: 1rem;
              color: #374151;
          }
    
          .event-title {
              margin: 0;
              font-size: 1.5rem;
              font-weight: bold;
              color: #111827;
          }
    
          .event-date {
              font-size: 1rem;
              color: #6B7280;
          }
    
          .location-info {
              display: flex;
              align-items: center;
              font-size: 1rem;
              color: #374151;
          }
    
          .location-info .pi-map-marker {
              color: #6366F1;
              margin-right: 0.5rem;
          }
    
          .location-warning {
              background-color: #FEF3C7;
              color: #92400E;
              padding: 0.75rem;
              border-radius: 8px;
              margin-top: 1rem;
              font-size: 0.95rem;
              display: flex;
              align-items: center;
              gap: 0.5rem;
          }
    
          .location-warning .pi-exclamation-triangle {
              font-size: 1.25rem;
          }
    
          .dialog-footer {
              display: flex;
              justify-content: flex-end;
              gap: 1rem;
              margin-top: 2rem;
          }
        }
      `]
})
export class EmptyDemoComponent implements OnInit {

    events!: any[];

    options: any;

    header: any;

    eventDialog: boolean = false;

    changedEvent: any;

    clickedEvent: CalendarEvent | null = null;
    items: ({ label: string; url: string; } | { label: string; url?: undefined; })[];

    constructor(private eventService: EventService) {

        this.items = [
      { label: 'Accueil', url: '/' },
      { label: 'Calendrier' }
    ];
    }
    ngOnInit() {
        this.eventService.getEvents().subscribe((events: any[]) => {
            // Transformer les événements du backend pour FullCalendar
            this.events = events.map(event => ({
                id: event.id,
                title: event.titre,
                start: event.date_debut,
                end: event.date_fin,
                extendedProps: {
                    description: event.description,
                    lieu: event.lieu,
                    capacite: event.capacite,
                    local: event.local,
                    statut: event.statut,
                    categorie: event.categorie,
                    latitude: event.latitude,
                    longitude: event.longitude
                }
            }));
    
            this.options = {
                ...this.options,
                events: this.events
            };
        });
    
        this.options = {
            plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
            initialView: 'dayGridMonth',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            editable: true,
            selectable: true,
            selectMirror: true,
            dayMaxEvents: true,
            eventClick: (e: any) => {
                this.eventDialog = true;
                this.clickedEvent = e.event;
    
                if (this.clickedEvent) {
                    console.log('Clicked event:', this.clickedEvent);
                    const props = this.clickedEvent.extendedProps;
                    this.changedEvent = {
                        title: this.clickedEvent.title,
                        start: this.clickedEvent.start,
                        end: this.clickedEvent.end,
                        description: props?.description,
                        lieu: props?.lieu,
                        latitude: props?.latitude,
                        longitude: props?.longitude,
                        capacite: props?.capacite
                    };

                    console.log('Changed event:', this.changedEvent);
                }
            }
        };
    
        this.changedEvent = {
            title: '',
            start: null,
            end: null,
            description: '',
            lieu: '',
            latitude: null,
            longitude: null,
            capacite: null
        };
    }
    

    save() {
      
    }

    reset() {
       
    }

    openGoogleMaps(lat: string, lng: string) {
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, '_blank');
}
}

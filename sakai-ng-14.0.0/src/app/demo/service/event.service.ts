import { Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Event } from '../api/event';

@Injectable({
    providedIn: 'root'
})
export class EventService {
    private baseUrl = 'http://127.0.0.1:8000/api';

    constructor(private http: HttpClient) {}

    getEvents(): Observable<Event[]> {
        return this.http.get<Event[]>(`${this.baseUrl}/evenements`, {
            params: { with: 'reservations' }
        });
    }

    addEvent(event: Event): Observable<Event> {
        const eventToSend = {
            ...event,
            date_debut: event.date_debut ? this.formatDate(event.date_debut) : null,
            date_fin: event.date_fin ? this.formatDate(event.date_fin) : null
        };
        return this.http.post<Event>(`${this.baseUrl}/evenements`, eventToSend);
    }

    getEvent(id: number): Observable<Event> {
        return this.http.get<Event>(`${this.baseUrl}/evenements/${id}`);
    }

    updateEvent(id: number, event: Event): Observable<Event> {
        const eventToSend = {
            ...event,
            date_debut: event.date_debut ? this.formatDate(event.date_debut) : null,
            date_fin: event.date_fin ? this.formatDate(event.date_fin) : null
        };
        return this.http.put<Event>(`${this.baseUrl}/evenements/${id}`, eventToSend);
    }

    deleteEvent(id: number): Observable<any> {
        return this.http.delete(`${this.baseUrl}/evenements/${id}`);
    }
    private formatDate(date: any): string {
        console.log("Type de date:", date, "instanceof Date:", date instanceof Date);
        const validDate = date instanceof Date ? date : new Date(date);
        return validDate.toISOString().slice(0, 19).replace('T', ' ');
    }
    // Ajoutez cette méthode à votre EventService existant
getEventsByDate(date: string): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.baseUrl}/by-date`, { 
      params: { date } 
    });
  }
       getEventss() {
            return this.http.get<any>('assets/demo/data/scheduleevents.json')
                .toPromise()
                .then(res => res.data as Event[])
                .then(data => data);
        }

         updateEventLocation(
        id: number,
        latitude: number,
        longitude: number
    ): Observable<any> {
        return this.http.put<any>(
            `${this.baseUrl}/evenements/${id}/localisation`,
            {
                latitude,
                longitude,
            }
        );
    }
    
}
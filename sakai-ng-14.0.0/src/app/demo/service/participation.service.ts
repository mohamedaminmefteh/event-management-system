import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError } from 'rxjs';
import { Participation } from '../api/participation';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ParticipationService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getParticipations(): Observable<Participation[]> {
    return this.http.get<any[]>(`${this.baseUrl}/reservations`).pipe(
      map((data) => data.map((item) => this.normalizeParticipation(item))),
      catchError(() => this.http.get<any[]>(`${this.baseUrl}/participations`).pipe(
        map((data) => data.map((item) => this.normalizeParticipation(item)))
      ))
    );
  }

  addParticipation(participation: Participation): Observable<Participation> {
    return this.http.post<any>(`${this.baseUrl}/reservations/reserver`, this.toBackendPayload(participation)).pipe(
      map((data) => this.normalizeParticipation(data)),
      catchError(() => this.http.post<any>(`${this.baseUrl}/participations`, this.toBackendPayload(participation)).pipe(
        map((data) => this.normalizeParticipation(data))
      ))
    );
  }

  getParticipation(id: number): Observable<Participation> {
    return this.http.get<any>(`${this.baseUrl}/reservations/${id}`).pipe(
      map((data) => this.normalizeParticipation(data)),
      catchError(() => this.http.get<any>(`${this.baseUrl}/participations/${id}`).pipe(
        map((data) => this.normalizeParticipation(data))
      ))
    );
  }

  updateParticipation(id: number, participation: Participation): Observable<Participation> {
    const body = {
      reservation_id: id,
      evenement_id: this.getEventId(participation.event),
      employe_id: localStorage.getItem('selectedEmployeId') || localStorage.getItem('employeId'),
      nombre_enfants: participation.nombreFamille,
      ages_enfants: participation.nombreFamille > 0 ? [] : null,
      prenom_partenaire: '',
      nom_partenaire: '',
      cin_partenaire: ''
    };
    return this.http.put<any>(`${this.baseUrl}/reservations/update-famille`, body).pipe(
      map((data) => this.normalizeParticipation(data))
    );
  }

  deleteParticipation(participation: Participation): Observable<any> {
    const body = {
      reservation_id: participation.id,
      evenement_id: participation.evenement?.id,
      employe_id: localStorage.getItem('employeId'),
      motif: 'Suppression par admin'
    };
    return this.http.put(`${this.baseUrl}/reservations/annuler`, body);
  }

  deleteParticipations(ids: number[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/reservations/delete-multiple`, { ids }).pipe(
      catchError(() => this.http.post(`${this.baseUrl}/participations/delete-multiple`, { ids }))
    );
  }

  private normalizeParticipation(item: any): Participation {
    const normalizedStatus = this.normalizeStatus(item.statut ?? item.status ?? '');
    const normalizedNombreFamille = item.nombreFamille ?? item.nombre_enfants ?? item.nombre_famille ?? 0;

    return {
      id: item.id,
      nom_participant: item.nom_participant ?? `${item.employe?.prenom ?? ''} ${item.employe?.nom ?? ''}`.trim(),
      event: item.event ?? item.evenement?.titre ?? item.evenement?.nom ?? '',
      local: item.local ?? item.employe?.local ?? '',
      nombreFamille: Number(normalizedNombreFamille),
      date_participation: item.date_participation ?? item.date ?? item.created_at ?? null,
      status: normalizedStatus,
      employe: item.employe,
      evenement: item.evenement,
      statut: normalizedStatus,
      nombre_enfants: Number(normalizedNombreFamille),
      motif_annulation: item.motif_annulation ?? item.motif ?? ''
    };
  }

  private toBackendPayload(participation: Participation): any {
    return {
      evenement_id: this.getEventId(participation.event),
      employe_id: localStorage.getItem('selectedEmployeId') || localStorage.getItem('employeId'),
      nom_participant: participation.nom_participant,
      local: participation.local,
      nombreFamille: participation.nombreFamille,
      nombre_enfants: participation.nombreFamille,
      status: participation.status,
      statut: participation.status,
      date_participation: this.formatDate(participation.date_participation)
    };
  }

  private eventsCache: any[] = [];

  setEventsCache(events: any[]): void {
    this.eventsCache = events;
  }

  private getEventId(eventTitle: string): number | null {
    if (!eventTitle) return null;
    const event = this.eventsCache?.find((ev: any) => ev.titre === eventTitle);
    return event?.id || null;
  }

  private normalizeStatus(status: string): string {
    const normalized = `${status}`.trim().toUpperCase();
    if (normalized.includes('CONFIRM')) return 'CONFIRMEE';
    if (normalized.includes('ANNUL') || normalized.includes('CANCEL')) return 'ANNULEE';
    if (normalized.includes('ATTENTE')) return 'EN_ATTENTE';
    return normalized || '';
  }

  private formatDate(date: Date | string | null): string | null {
    if (!date) return null;
    if (date instanceof Date) {
      return date.toISOString().slice(0, 19).replace('T', ' ');
    }
    return date;
  }
}

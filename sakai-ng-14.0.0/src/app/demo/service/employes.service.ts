import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Employe } from '../api/employes';

@Injectable({
  providedIn: 'root'
})
export class EmployesService {
  addEmploye(payload: Employe) {
      throw new Error('Method not implemented.');
  }
  private apiUrl = 'http://127.0.0.1:8000/api/employes';

  constructor(private http: HttpClient) {}

  getAllEmployes(): Observable<Employe[]> {
    return this.http.get<Employe[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  getEmployeById(id: number): Observable<Employe> {
    return this.http.get<Employe>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createEmploye(employe: Employe): Observable<any> {
    return this.http.post(this.apiUrl, employe).pipe(
      catchError(this.handleError)
    );
  }

  updateEmploye(id: number, employe: Partial<Employe>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, employe).pipe(
      catchError(this.handleError)
    );
  }

  deleteEmploye(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  remplacerEmploye(): Observable<any> {
    return this.http.post(`${this.apiUrl}/remplacer`, {}).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('Erreur côté client ou réseau:', error);
    if (error.error instanceof ErrorEvent) {
      return throwError(() => new Error(`Erreur: ${error.error.message}`));
    } else {
      return throwError(() =>
        new Error(`Code ${error.status}: ${error.message} - Détails: ${JSON.stringify(error.error)}`)
      );
    }
  }
  getEmployeByMail(email: string): Observable<Employe> {
    return this.http.get<Employe>(`${this.apiUrl}/mail/${encodeURIComponent(email)}`).pipe(
        catchError(this.handleError)
    );
}
}

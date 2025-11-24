import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Agenda } from '../models/agenda.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AgendaService {
  private readonly API_URL = `${environment.apiUrl}/agendas`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Agenda[]> {
    return this.http.get<Agenda[]>(this.API_URL);
  }

  getById(id: number): Observable<Agenda> {
    return this.http.get<Agenda>(`${this.API_URL}/${id}`);
  }

  create(agenda: Partial<Agenda>): Observable<Agenda> {
    return this.http.post<Agenda>(this.API_URL, agenda);
  }

  update(id: number, agenda: Partial<Agenda>): Observable<Agenda> {
    return this.http.put<Agenda>(`${this.API_URL}/${id}`, agenda);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}

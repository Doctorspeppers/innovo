import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Agendamento, PaginatedResponse } from '../models/agendamento.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AgendamentoService {
  private readonly API_URL = `${environment.apiUrl}/agendamentos`;

  constructor(private http: HttpClient) {}

  getGrade(agendaId: number, data: string): Observable<Agendamento[]> {
    const params = new HttpParams()
      .set('agendaId', agendaId.toString())
      .set('data', data);

    return this.http.get<Agendamento[]>(`${this.API_URL}/grade`, { params });
  }

  lockHorario(agendamentoId: number): Observable<Agendamento> {
    return this.http.post<Agendamento>(`${this.API_URL}/lock`, { agendamentoId });
  }

  unlockHorario(agendamentoId: number): Observable<Agendamento> {
    return this.http.delete<Agendamento>(`${this.API_URL}/${agendamentoId}/unlock`);
  }

  confirmAgendamento(agendamentoId: number, pacienteNome?: string): Observable<Agendamento> {
    return this.http.post<Agendamento>(`${this.API_URL}/confirm`, {
      agendamentoId,
      pacienteNome
    });
  }

  listAgendamentos(agendaId?: number, page = 1, limit = 20): Observable<PaginatedResponse<Agendamento>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (agendaId) {
      params = params.set('agendaId', agendaId.toString());
    }

    return this.http.get<PaginatedResponse<Agendamento>>(this.API_URL, { params });
  }
}

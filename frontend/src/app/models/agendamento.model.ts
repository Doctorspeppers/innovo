import { Agenda } from './agenda.model';

export type AgendamentoStatus = 'livre' | 'trancado' | 'agendado';

export interface Agendamento {
  id: number;
  agendaId: number;
  agenda?: Agenda;
  data: Date;
  horario: string;
  status: AgendamentoStatus;
  pacienteNome?: string;
  lockedBy?: number;
  lockedAt?: Date;
  compositeKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SseEvent {
  type: 'horario.trancado' | 'horario.destrancado' | 'horario.agendado';
  data: Agendamento;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

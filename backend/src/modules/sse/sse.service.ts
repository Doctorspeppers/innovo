import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';

export interface SseEvent {
  type: 'horario.trancado' | 'horario.destrancado' | 'horario.agendado';
  data: any;
}

@Injectable()
export class SseService {
  private eventSubject = new Subject<SseEvent>();

  emit(event: SseEvent): void {
    this.eventSubject.next(event);
  }

  getEvents(): Observable<SseEvent> {
    return this.eventSubject.asObservable();
  }
}

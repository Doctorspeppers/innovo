import { Injectable, NgZone } from '@angular/core';
import { Observable } from 'rxjs';
import { SseEvent } from '../models/agendamento.model';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/auth.service';

@Injectable({
  providedIn: 'root'
})
export class SseService {
  private eventSource: EventSource | null = null;

  constructor(
    private ngZone: NgZone,
    private authService: AuthService
  ) {}

  connect(): Observable<SseEvent> {
    return new Observable(observer => {
      const token = this.authService.getToken();
      if (!token) {
        observer.error('No token available');
        return;
      }

      const url = `${environment.apiUrl}/sse/events?token=${encodeURIComponent(token)}`;
      this.eventSource = new EventSource(url);

      this.eventSource.onmessage = (event) => {
        this.ngZone.run(() => {
          try {
            const data: SseEvent = JSON.parse(event.data);
            observer.next(data);
          } catch (e) {
            console.error('Error parsing SSE event', e);
          }
        });
      };

      this.eventSource.onerror = (error) => {
        this.ngZone.run(() => {
          console.error('SSE error', error);
          observer.error(error);
        });
      };

      return () => {
        this.disconnect();
      };
    });
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}

import { Controller, Sse, UseGuards } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { SseService } from './sse.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('sse')
export class SseController {
  constructor(private readonly sseService: SseService) {}

  @Sse('events')
  @UseGuards(JwtAuthGuard)
  events(): Observable<MessageEvent> {
    return this.sseService.getEvents().pipe(
      map((event) => ({
        data: JSON.stringify(event),
      } as MessageEvent)),
    );
  }
}

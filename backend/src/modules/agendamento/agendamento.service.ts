import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Agendamento, AgendamentoStatus } from '../../common/entities';
import { SseService } from '../sse/sse.service';

@Injectable()
export class AgendamentoService {
  private readonly LOCK_TIMEOUT_MINUTES = 5;

  constructor(
    @InjectRepository(Agendamento)
    private readonly agendamentoRepository: Repository<Agendamento>,
    @Inject(forwardRef(() => SseService))
    private readonly sseService: SseService,
  ) {}

  async getGrade(agendaId: number, data: string): Promise<Agendamento[]> {
    const horarios = this.generateHorarios();
    const agendamentos: Agendamento[] = [];

    for (const horario of horarios) {
      const compositeKey = `${agendaId}-${data}-${horario}`;

      let agendamento = await this.agendamentoRepository.findOne({
        where: { compositeKey },
        relations: ['agenda'],
      });

      if (!agendamento) {
        agendamento = this.agendamentoRepository.create({
          agendaId,
          data: new Date(data),
          horario,
          compositeKey,
          status: AgendamentoStatus.LIVRE,
        });
        await this.agendamentoRepository.save(agendamento);
      } else {
        await this.validateAndReleaseExpiredLock(agendamento);
      }

      agendamentos.push(agendamento);
    }

    return agendamentos;
  }

  async lockHorario(agendamentoId: number, userId: number): Promise<Agendamento> {
    return this.agendamentoRepository.manager.transaction(async (manager) => {
      const agendamento = await manager.findOne(Agendamento, {
        where: { id: agendamentoId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!agendamento) {
        throw new NotFoundException('Agendamento não encontrado');
      }

      await this.validateAndReleaseExpiredLock(agendamento);

      if (agendamento.status !== AgendamentoStatus.LIVRE) {
        throw new ConflictException('Horário não está disponível');
      }

      agendamento.status = AgendamentoStatus.TRANCADO;
      agendamento.lockedBy = userId;
      agendamento.lockedAt = new Date();

      const saved = await manager.save(agendamento);

      this.sseService.emit({
        type: 'horario.trancado',
        data: saved,
      });

      return saved;
    });
  }

  async unlockHorario(agendamentoId: number, userId: number): Promise<Agendamento> {
    const agendamento = await this.agendamentoRepository.findOne({
      where: { id: agendamentoId },
    });

    if (!agendamento) {
      throw new NotFoundException('Agendamento não encontrado');
    }

    if (agendamento.lockedBy !== userId) {
      throw new BadRequestException('Você não trancou este horário');
    }

    agendamento.status = AgendamentoStatus.LIVRE;
    agendamento.lockedBy = null;
    agendamento.lockedAt = null;

    const saved = await this.agendamentoRepository.save(agendamento);

    this.sseService.emit({
      type: 'horario.destrancado',
      data: saved,
    });

    return saved;
  }

  async confirmAgendamento(
    agendamentoId: number,
    userId: number,
    pacienteNome?: string,
  ): Promise<Agendamento> {
    return this.agendamentoRepository.manager.transaction(async (manager) => {
      const agendamento = await manager.findOne(Agendamento, {
        where: { id: agendamentoId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!agendamento) {
        throw new NotFoundException('Agendamento não encontrado');
      }

      if (agendamento.status !== AgendamentoStatus.TRANCADO) {
        throw new BadRequestException('Horário não está trancado');
      }

      if (agendamento.lockedBy !== userId) {
        throw new BadRequestException('Você não trancou este horário');
      }

      agendamento.status = AgendamentoStatus.AGENDADO;
      agendamento.pacienteNome = pacienteNome || null;

      const saved = await manager.save(agendamento);

      this.sseService.emit({
        type: 'horario.agendado',
        data: saved,
      });

      return saved;
    });
  }

  async listAgendamentos(
    agendaId?: number,
    page = 1,
    limit = 20,
  ): Promise<{ data: Agendamento[]; total: number; page: number; totalPages: number }> {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const query = this.agendamentoRepository
      .createQueryBuilder('agendamento')
      .leftJoinAndSelect('agendamento.agenda', 'agenda')
      .where('agendamento.status = :status', { status: AgendamentoStatus.AGENDADO })
      .andWhere('agendamento.data >= :hoje', { hoje })
      .orderBy('agendamento.data', 'ASC')
      .addOrderBy('agendamento.horario', 'ASC');

    if (agendaId) {
      query.andWhere('agendamento.agendaId = :agendaId', { agendaId });
    }

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  private async validateAndReleaseExpiredLock(agendamento: Agendamento): Promise<void> {
    if (agendamento.status === AgendamentoStatus.TRANCADO && agendamento.lockedAt) {
      const now = new Date();
      const lockTime = new Date(agendamento.lockedAt);
      const diffMinutes = (now.getTime() - lockTime.getTime()) / (1000 * 60);

      if (diffMinutes > this.LOCK_TIMEOUT_MINUTES) {
        agendamento.status = AgendamentoStatus.LIVRE;
        agendamento.lockedBy = null;
        agendamento.lockedAt = null;
        await this.agendamentoRepository.save(agendamento);
      }
    }
  }

  private generateHorarios(): string[] {
    const horarios: string[] = [];
    let hora = 7;
    let minuto = 0;

    while (hora < 18) {
      const horarioStr = `${hora.toString().padStart(2, '0')}:${minuto.toString().padStart(2, '0')}`;
      horarios.push(horarioStr);

      minuto += 30;
      if (minuto >= 60) {
        minuto = 0;
        hora++;
      }
    }

    return horarios;
  }
}

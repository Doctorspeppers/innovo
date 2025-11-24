import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agenda } from '../../common/entities';
import { CreateAgendaDto, UpdateAgendaDto } from '../../common/dto/agenda.dto';

@Injectable()
export class AgendaService {
  constructor(
    @InjectRepository(Agenda)
    private readonly agendaRepository: Repository<Agenda>,
  ) {}

  async create(createAgendaDto: CreateAgendaDto): Promise<Agenda> {
    const agenda = this.agendaRepository.create(createAgendaDto);
    return this.agendaRepository.save(agenda);
  }

  async findAll(): Promise<Agenda[]> {
    return this.agendaRepository.find({
      order: { nome: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Agenda> {
    const agenda = await this.agendaRepository.findOne({ where: { id } });

    if (!agenda) {
      throw new NotFoundException(`Agenda com ID ${id} não encontrada`);
    }

    return agenda;
  }

  async update(id: number, updateAgendaDto: UpdateAgendaDto): Promise<Agenda> {
    const agenda = await this.findOne(id);

    Object.assign(agenda, updateAgendaDto);

    return this.agendaRepository.save(agenda);
  }

  async remove(id: number): Promise<void> {
    const agenda = await this.findOne(id);
    await this.agendaRepository.remove(agenda);
  }
}

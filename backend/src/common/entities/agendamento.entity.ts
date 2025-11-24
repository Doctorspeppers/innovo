import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Agenda } from './agenda.entity';
import { User } from './user.entity';

export enum AgendamentoStatus {
  LIVRE = 'livre',
  TRANCADO = 'trancado',
  AGENDADO = 'agendado',
}

@Entity('agendamentos')
@Index(['agendaId', 'data'])
@Index(['status'])
@Index(['lockedAt'])
export class Agendamento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  agendaId: number;

  @ManyToOne(() => Agenda)
  @JoinColumn({ name: 'agendaId' })
  agenda: Agenda;

  @Column({ type: 'date' })
  data: Date;

  @Column({ length: 5 })
  horario: string;

  @Column({
    type: 'enum',
    enum: AgendamentoStatus,
    default: AgendamentoStatus.LIVRE,
  })
  status: AgendamentoStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  pacienteNome: string | null;

  @Column({ type: 'int', nullable: true })
  lockedBy: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'lockedBy' })
  user: User | null;

  @Column({ type: 'datetime', nullable: true })
  lockedAt: Date | null;

  @Column()
  @Index({ unique: true })
  compositeKey: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

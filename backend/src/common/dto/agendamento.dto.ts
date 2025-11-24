import { IsNotEmpty, IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class GetGradeDto {
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  agendaId: number;

  @IsNotEmpty()
  @IsDateString()
  data: string;
}

export class LockHorarioDto {
  @IsNotEmpty()
  @IsNumber()
  agendamentoId: number;
}

export class ConfirmAgendamentoDto {
  @IsNotEmpty()
  @IsNumber()
  agendamentoId: number;

  @IsOptional()
  @IsString()
  pacienteNome?: string;
}

export class ListAgendamentosDto {
  @IsOptional()
  @IsNumber()
  agendaId?: number;

  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;
}

import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAgendaDto {
  @IsNotEmpty()
  @IsString()
  nome: string;

  @IsOptional()
  @IsString()
  especialidade?: string;
}

export class UpdateAgendaDto {
  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsString()
  especialidade?: string;
}

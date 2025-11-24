import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { AgendamentoService } from './agendamento.service';
import {
  GetGradeDto,
  LockHorarioDto,
  ConfirmAgendamentoDto,
  ListAgendamentosDto,
} from '../../common/dto/agendamento.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { User } from '../../common/entities';

@Controller('agendamentos')
@UseGuards(JwtAuthGuard)
export class AgendamentoController {
  constructor(private readonly agendamentoService: AgendamentoService) {}

  @Get('grade')
  getGrade(@Query() getGradeDto: GetGradeDto) {
    return this.agendamentoService.getGrade(
      getGradeDto.agendaId,
      getGradeDto.data,
    );
  }

  @Post('lock')
  lockHorario(@Body() lockHorarioDto: LockHorarioDto, @GetUser() user: User) {
    return this.agendamentoService.lockHorario(
      lockHorarioDto.agendamentoId,
      user.id,
    );
  }

  @Delete(':id/unlock')
  unlockHorario(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.agendamentoService.unlockHorario(id, user.id);
  }

  @Post('confirm')
  confirmAgendamento(
    @Body() confirmDto: ConfirmAgendamentoDto,
    @GetUser() user: User,
  ) {
    return this.agendamentoService.confirmAgendamento(
      confirmDto.agendamentoId,
      user.id,
      confirmDto.pacienteNome,
    );
  }

  @Get()
  listAgendamentos(@Query() listDto: ListAgendamentosDto) {
    return this.agendamentoService.listAgendamentos(
      listDto.agendaId,
      listDto.page || 1,
      listDto.limit || 20,
    );
  }
}

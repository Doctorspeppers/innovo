import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AgendaService } from '../../services/agenda.service';
import { AgendamentoService } from '../../services/agendamento.service';
import { SseService } from '../../services/sse.service';
import { Agenda } from '../../models/agenda.model';
import { Agendamento, AgendamentoStatus } from '../../models/agendamento.model';

@Component({
  selector: 'app-agendamento',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './agendamento.component.html',
  styleUrls: ['./agendamento.component.scss']
})
export class AgendamentoComponent implements OnInit, OnDestroy {
  searchForm: FormGroup;
  agendas: Agenda[] = [];
  horarios: Agendamento[] = [];
  selectedHorarios: Agendamento[] = [];
  loading = false;
  error: string | null = null;

  private sseSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private agendaService: AgendaService,
    private agendamentoService: AgendamentoService,
    private sseService: SseService
  ) {
    this.searchForm = this.fb.group({
      agendaId: ['', Validators.required],
      data: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadAgendas();
    this.connectSSE();
  }

  ngOnDestroy(): void {
    this.sseSubscription?.unsubscribe();
    this.sseService.disconnect();
  }

  loadAgendas(): void {
    this.agendaService.getAll().subscribe({
      next: (agendas) => this.agendas = agendas,
      error: (err) => console.error('Erro ao carregar agendas', err)
    });
  }

  onSearch(): void {
    if (this.searchForm.invalid) return;

    this.loading = true;
    this.error = null;
    const { agendaId, data } = this.searchForm.value;

    this.agendamentoService.getGrade(agendaId, data).subscribe({
      next: (horarios) => {
        this.horarios = horarios;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erro ao buscar horários';
        this.loading = false;
      }
    });
  }

  onHorarioClick(horario: Agendamento): void {
    if (horario.status !== 'livre') return;

    this.agendamentoService.lockHorario(horario.id).subscribe({
      next: (updated) => {
        this.updateHorario(updated);
        this.selectedHorarios.push(updated);
      },
      error: (err) => {
        alert(err.error?.message || 'Erro ao trancar horário');
      }
    });
  }

  onRemoveSelected(horario: Agendamento): void {
    this.agendamentoService.unlockHorario(horario.id).subscribe({
      next: (updated) => {
        this.updateHorario(updated);
        this.selectedHorarios = this.selectedHorarios.filter(h => h.id !== horario.id);
      },
      error: (err) => {
        alert('Erro ao destrancar horário');
      }
    });
  }

  onAgendar(): void {
    if (this.selectedHorarios.length === 0) return;

    const pacienteNome = prompt('Nome do paciente (opcional):');

    const confirmations = this.selectedHorarios.map(h =>
      this.agendamentoService.confirmAgendamento(h.id, pacienteNome || undefined)
    );

    Promise.all(confirmations.map(obs => obs.toPromise())).then(() => {
      alert('Agendamentos confirmados!');
      this.selectedHorarios = [];
      this.onSearch();
    }).catch(err => {
      alert('Erro ao confirmar agendamentos');
    });
  }

  getStatusClass(status: AgendamentoStatus): string {
    return status;
  }

  private connectSSE(): void {
    this.sseSubscription = this.sseService.connect().subscribe({
      next: (event) => {
        this.updateHorario(event.data);
      },
      error: (err) => console.error('SSE error', err)
    });
  }

  private updateHorario(updated: Agendamento): void {
    const index = this.horarios.findIndex(h => h.id === updated.id);
    if (index !== -1) {
      this.horarios[index] = updated;
    }
  }
}

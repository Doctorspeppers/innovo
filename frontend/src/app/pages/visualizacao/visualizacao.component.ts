import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AgendaService } from '../../services/agenda.service';
import { AgendamentoService } from '../../services/agendamento.service';
import { Agenda } from '../../models/agenda.model';
import { Agendamento, PaginatedResponse } from '../../models/agendamento.model';

@Component({
  selector: 'app-visualizacao',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './visualizacao.component.html',
  styleUrls: ['./visualizacao.component.scss']
})
export class VisualizacaoComponent implements OnInit {
  filterForm: FormGroup;
  agendas: Agenda[] = [];
  agendamentos: Agendamento[] = [];
  currentPage = 1;
  totalPages = 1;
  total = 0;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private agendaService: AgendaService,
    private agendamentoService: AgendamentoService
  ) {
    this.filterForm = this.fb.group({
      agendaId: ['']
    });
  }

  ngOnInit(): void {
    this.loadAgendas();
    this.loadAgendamentos();
  }

  loadAgendas(): void {
    this.agendaService.getAll().subscribe({
      next: (agendas) => this.agendas = agendas,
      error: (err) => console.error('Erro ao carregar agendas', err)
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadAgendamentos();
  }

  loadAgendamentos(): void {
    this.loading = true;
    const agendaId = this.filterForm.value.agendaId || undefined;

    this.agendamentoService.listAgendamentos(agendaId, this.currentPage, 20).subscribe({
      next: (response: PaginatedResponse<Agendamento>) => {
        this.agendamentos = response.data;
        this.total = response.total;
        this.totalPages = response.totalPages;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar agendamentos', err);
        this.loading = false;
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadAgendamentos();
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('pt-BR');
  }
}

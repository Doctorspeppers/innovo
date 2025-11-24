import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'agendamento',
    loadComponent: () => import('./pages/agendamento/agendamento.component').then(m => m.AgendamentoComponent),
    canActivate: [authGuard]
  },
  {
    path: 'visualizacao',
    loadComponent: () => import('./pages/visualizacao/visualizacao.component').then(m => m.VisualizacaoComponent),
    canActivate: [authGuard]
  },
  {
    path: '',
    redirectTo: 'agendamento',
    pathMatch: 'full'
  }
];

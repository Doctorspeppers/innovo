export interface User {
  id: number;
  nome: string;
  email: string;
  role: 'admin' | 'atendente';
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
}

export interface AuthResponse {
  accessToken: string;
}

import { UserRole } from '../entities';

export interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
}

import { UserRole, UserStatus, ReservationStatus } from '../constants';

export interface JwtUserPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface RegisterBody {
  name: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
}

export interface RefreshTokenBody {
  refreshToken: string;
}

import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: JwtUserPayload;
}

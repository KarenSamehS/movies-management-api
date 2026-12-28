export interface User {
  id: number;
  name: string;
  email: string;
}

/** Response of POST /api/auth/login and POST /api/auth/register. */
export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}

import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_BASE } from '../api';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/auth';

const TOKEN_KEY = 'movies.token';
const USER_KEY = 'movies.user';

/**
 * Keeps track of who is logged in.
 * The JWT and user are saved in localStorage so a page refresh keeps you logged in.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly token = signal<string | null>(null);
  private readonly user = signal<User | null>(null);

  /** Read-only views for components: they can show these but not change them. */
  readonly currentUser = this.user.asReadonly();
  readonly isLoggedIn = computed(() => this.token() !== null);

  constructor() {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedToken && savedUser && !isExpired(savedToken)) {
      this.token.set(savedToken);
      this.user.set(JSON.parse(savedUser) as User);
    } else {
      this.clearSession();
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE}/auth/login`, credentials)
      .pipe(tap((response) => this.save(response)));
  }

  register(details: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE}/auth/register`, details)
      .pipe(tap((response) => this.save(response)));
  }

  /** Returns the token only while it is still valid; logs out if it has expired. */
  getToken(): string | null {
    const token = this.token();
    if (token && isExpired(token)) {
      this.clearSession();
      return null;
    }
    return token;
  }

  /** Log out and go back to the movie list. */
  logout(): void {
    this.clearSession();
    void this.router.navigateByUrl('/movies');
  }

  /** Forget the token and user without navigating anywhere. */
  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.token.set(null);
    this.user.set(null);
  }

  private save({ token, user }: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.token.set(token);
    this.user.set(user);
  }
}

/**
 * A JWT is three base64url parts: header.payload.signature.
 * The payload holds `exp` (expiry, in seconds). We only read it to log out on time;
 * the API is still the one that checks the signature.
 */
export function isExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload)) as { exp?: number };
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

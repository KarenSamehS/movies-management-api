import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE } from '../api';
import { AuthService } from '../services/auth.service';

/**
 * Runs for every HttpClient request.
 * 1. If we have a token and the request goes to our API, add "Authorization: Bearer <token>".
 * 2. If the API answers 401 to a request that carried a token, the token is no longer
 *    valid: log out and send the user to the login page.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();

  if (!token || !request.url.startsWith(API_BASE)) {
    return next(request);
  }

  const withToken = request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  return next(withToken).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.clearSession();
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};

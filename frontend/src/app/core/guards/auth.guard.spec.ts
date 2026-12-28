import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { fakeToken } from '../../../testing/test-helpers';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  function runGuard(url: string) {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );
  }

  beforeEach(() => localStorage.clear());

  it('lets a logged-in user through', () => {
    localStorage.setItem('movies.token', fakeToken());
    localStorage.setItem('movies.user', JSON.stringify({ id: 1, name: 'Karen', email: 'a@b.com' }));

    expect(runGuard('/movies/new')).toBe(true);
  });

  it('sends a logged-out user to /login with a returnUrl', () => {
    const result = runGuard('/movies/new');

    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/login?returnUrl=%2Fmovies%2Fnew');
  });
});

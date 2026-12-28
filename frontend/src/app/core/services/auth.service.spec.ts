import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { fakeToken } from '../../../testing/test-helpers';
import { AuthService, isExpired } from './auth.service';

describe('AuthService', () => {
  let http: HttpTestingController;

  function setup(): AuthService {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => http.verify());

  it('starts logged out when nothing is saved', () => {
    const auth = setup();
    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.currentUser()).toBeNull();
  });

  it('saves the token and user after login', () => {
    const auth = setup();
    const token = fakeToken();

    auth.login({ email: 'a@b.com', password: 'password1' }).subscribe();
    const request = http.expectOne('/api/auth/login');
    expect(request.request.method).toBe('POST');
    request.flush({ token, user: { id: 1, name: 'Karen', email: 'a@b.com' } });

    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.currentUser()?.name).toBe('Karen');
    expect(auth.getToken()).toBe(token);
    expect(localStorage.getItem('movies.token')).toBe(token);
  });

  it('restores a saved, unexpired session', () => {
    localStorage.setItem('movies.token', fakeToken());
    localStorage.setItem('movies.user', JSON.stringify({ id: 1, name: 'Karen', email: 'a@b.com' }));

    expect(setup().isLoggedIn()).toBe(true);
  });

  it('ignores a saved token that has expired', () => {
    localStorage.setItem('movies.token', fakeToken(-60));
    localStorage.setItem('movies.user', JSON.stringify({ id: 1, name: 'Karen', email: 'a@b.com' }));

    const auth = setup();
    expect(auth.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('movies.token')).toBeNull();
  });

  it('clears everything on logout', () => {
    localStorage.setItem('movies.token', fakeToken());
    localStorage.setItem('movies.user', JSON.stringify({ id: 1, name: 'Karen', email: 'a@b.com' }));
    const auth = setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    auth.logout();

    expect(auth.isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/movies');
    expect(localStorage.getItem('movies.token')).toBeNull();
  });

  it('isExpired treats broken tokens as expired', () => {
    expect(isExpired('not-a-jwt')).toBe(true);
    expect(isExpired(fakeToken(60))).toBe(false);
  });
});

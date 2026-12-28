import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { fakeToken } from '../../../testing/test-helpers';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  function setup(loggedIn: boolean): void {
    localStorage.clear();
    if (loggedIn) {
      localStorage.setItem('movies.token', fakeToken());
      localStorage.setItem('movies.user', JSON.stringify({ id: 1, name: 'Karen', email: 'a@b.com' }));
    }
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  }

  afterEach(() => controller.verify());

  it('adds the Bearer token to API requests when logged in', () => {
    setup(true);
    http.get('/api/movies').subscribe();

    const request = controller.expectOne('/api/movies');
    expect(request.request.headers.get('Authorization')).toBe(`Bearer ${localStorage.getItem('movies.token')}`);
    request.flush([]);
  });

  it('adds no header when logged out', () => {
    setup(false);
    http.get('/api/movies').subscribe();

    const request = controller.expectOne('/api/movies');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush([]);
  });

  it('never sends the token to other websites', () => {
    setup(true);
    http.get('https://example.com/poster.jpg').subscribe();

    const request = controller.expectOne('https://example.com/poster.jpg');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush('');
  });

  it('logs out and goes to /login when the API answers 401', () => {
    setup(true);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    http.delete('/api/movies/1').subscribe({ error: () => undefined });
    controller.expectOne('/api/movies/1').flush({ message: 'Invalid or expired token' }, { status: 401, statusText: 'Unauthorized' });

    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.anything());
  });
});

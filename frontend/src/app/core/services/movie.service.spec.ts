import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { makeMovie } from '../../../testing/test-helpers';
import { MovieService } from './movie.service';

describe('MovieService', () => {
  let service: MovieService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends only the filters that have a value', () => {
    service.getMovies({ name: '  inter ', year: null, category: '' }).subscribe();

    const request = http.expectOne((req) => req.url === '/api/movies');
    expect(request.request.params.get('name')).toBe('inter');
    expect(request.request.params.has('year')).toBe(false);
    expect(request.request.params.has('category')).toBe(false);
    request.flush([]);
  });

  it('sends year and category when set', () => {
    service.getMovies({ year: 2014, category: 'Sci-Fi' }).subscribe();

    const request = http.expectOne((req) => req.url === '/api/movies');
    expect(request.request.params.get('year')).toBe('2014');
    expect(request.request.params.get('category')).toBe('Sci-Fi');
    request.flush([]);
  });

  it('builds a sorted list of unique categories', () => {
    let categories: string[] = [];
    service.getCategories().subscribe((result) => (categories = result));

    http
      .expectOne('/api/movies')
      .flush([
        makeMovie(1, { category: 'Sci-Fi' }),
        makeMovie(2, { category: 'Action' }),
        makeMovie(3, { category: 'Sci-Fi' }),
      ]);

    expect(categories).toEqual(['Action', 'Sci-Fi']);
  });

  it('uses the right method and URL for create, update and delete', () => {
    const movie = { name: 'X', year: 2000, category: 'Drama', image_url: null, description: null };

    service.createMovie(movie).subscribe();
    const create = http.expectOne('/api/movies');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual(movie);
    create.flush({ message: 'ok', movieId: 5 });

    service.updateMovie(5, movie).subscribe();
    expect(http.expectOne('/api/movies/5').request.method).toBe('PUT');

    service.deleteMovie(5).subscribe();
    expect(http.expectOne('/api/movies/5').request.method).toBe('DELETE');
  });
});

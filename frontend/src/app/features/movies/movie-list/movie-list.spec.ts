import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Movie } from '../../../core/models/movie';
import { MovieService } from '../../../core/services/movie.service';
import { makeMovie } from '../../../../testing/test-helpers';
import { MovieList } from './movie-list';

describe('MovieList', () => {
  let fixture: ComponentFixture<MovieList>;

  async function create(getMovies: () => ReturnType<MovieService['getMovies']>): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [MovieList],
      providers: [
        provideRouter([]),
        { provide: MovieService, useValue: { getMovies: vi.fn(getMovies), getCategories: () => of(['Drama']) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieList);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const titles = (page: HTMLElement) => [...page.querySelectorAll('mat-card-title')].map((e) => e.textContent?.trim());

  it('shows the first 12 movies and a paginator when there are more', async () => {
    const movies: Movie[] = Array.from({ length: 14 }, (_, i) => makeMovie(i + 1));
    const page = await create(() => of(movies));

    expect(page.querySelector('.result-count')?.textContent).toContain('14 movies found');
    expect(titles(page)).toHaveLength(12);
    expect(page.querySelector('mat-paginator')).not.toBeNull();

    fixture.componentInstance.onPage({ pageIndex: 1, pageSize: 12, length: 14 });
    await fixture.whenStable();
    expect(titles(page)).toEqual(['Movie 13', 'Movie 14']);
  });

  it('shows a message when nothing matches', async () => {
    const page = await create(() => of([]));
    expect(page.textContent).toContain('No movies match your search.');
  });

  it('shows the API error with a retry button', async () => {
    const page = await create(() => throwError(() => ({ status: 500, error: { message: 'Error fetching movies' } })));

    expect(page.querySelector('[role=alert]')?.textContent).toContain('Error fetching movies');
    expect(page.querySelector('[role=alert] button')?.textContent).toContain('Try again');
  });
});

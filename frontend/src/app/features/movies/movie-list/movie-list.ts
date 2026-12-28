import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { Subject, catchError, debounceTime, map, merge, of, startWith, switchMap, tap } from 'rxjs';
import { apiErrorMessage } from '../../../core/api';
import { Movie } from '../../../core/models/movie';
import { MovieService } from '../../../core/services/movie.service';

interface ListState {
  status: 'loading' | 'loaded' | 'error';
  movies: Movie[];
  error?: string;
}

@Component({
  selector: 'app-movie-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.scss',
})
export class MovieList {
  private readonly movieService = inject(MovieService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly pageSize = 12;
  readonly pageIndex = signal(0);

  /** The search box and the two filters. Each one maps to a query parameter of GET /api/movies. */
  readonly filters = this.fb.group({
    name: '',
    year: this.fb.control<number | null>(null),
    category: '',
  });

  /** Lets the "Try again" button re-run the last request. */
  private readonly retry$ = new Subject<void>();

  /**
   * RxJS pipeline:
   * - wait until the user stops typing for 300 ms (debounceTime),
   * - go back to page 1 when the filters change,
   * - call the API; switchMap cancels the previous request if a new one starts,
   * - turn the result into a loading / loaded / error state.
   * toSignal() then turns the stream into a signal the template can read.
   */
  private readonly state = toSignal(
    merge(
      this.filters.valueChanges.pipe(
        debounceTime(300),
        tap(() => this.pageIndex.set(0)),
      ),
      this.retry$,
    ).pipe(
      startWith(null),
      map(() => this.filters.getRawValue()),
      switchMap((filters) =>
        this.movieService.getMovies(filters).pipe(
          map((movies): ListState => ({ status: 'loaded', movies })),
          catchError((error: unknown) => of<ListState>({ status: 'error', movies: [], error: apiErrorMessage(error) })),
          startWith<ListState>({ status: 'loading', movies: [] }),
        ),
      ),
    ),
    { initialValue: { status: 'loading', movies: [] } as ListState },
  );

  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);
  readonly movies = computed(() => this.state().movies);

  /** The API returns every match at once, so the page is cut out here in the browser. */
  readonly pagedMovies = computed(() => {
    const start = this.pageIndex() * this.pageSize;
    return this.movies().slice(start, start + this.pageSize);
  });

  readonly categories = toSignal(this.movieService.getCategories().pipe(catchError(() => of<string[]>([]))), {
    initialValue: [],
  });

  /** Current filter values as a signal, used to show the "Clear filters" button. */
  private readonly filterValues = toSignal(this.filters.valueChanges.pipe(map(() => this.filters.getRawValue())), {
    initialValue: this.filters.getRawValue(),
  });

  readonly hasFilters = computed(() => {
    const { name, year, category } = this.filterValues();
    return name !== '' || year !== null || category !== '';
  });

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    document.querySelector<HTMLElement>('main h1')?.focus();
  }

  clearFilters(): void {
    this.filters.reset();
  }

  retry(): void {
    this.retry$.next();
  }
}

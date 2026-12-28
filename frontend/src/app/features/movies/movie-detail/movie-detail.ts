import { Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { apiErrorMessage } from '../../../core/api';
import { Movie } from '../../../core/models/movie';
import { AuthService } from '../../../core/services/auth.service';
import { MovieService } from '../../../core/services/movie.service';

type DetailState =
  | { status: 'loading' }
  | { status: 'loaded'; movie: Movie }
  | { status: 'error'; error: string; notFound: boolean };

@Component({
  selector: 'app-movie-detail',
  imports: [RouterLink, MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.scss',
})
export class MovieDetail {
  private readonly movieService = inject(MovieService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  protected readonly auth = inject(AuthService);

  /** Filled from the :id part of the URL (thanks to withComponentInputBinding in app.config.ts). */
  readonly id = input.required<string>();

  readonly deleting = signal(false);
  readonly deleteError = signal<string | null>(null);

  /** Re-fetches whenever the id changes, e.g. going from /movies/1 to /movies/2. */
  readonly state = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.movieService.getMovie(Number(id)).pipe(
          map((movie): DetailState => ({ status: 'loaded', movie })),
          catchError((error: unknown) =>
            of<DetailState>({
              status: 'error',
              error: apiErrorMessage(error),
              notFound: (error as { status?: number }).status === 404,
            }),
          ),
          startWith<DetailState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as DetailState },
  );

  deleteMovie(movie: Movie): void {
    if (!confirm(`Delete "${movie.name}"? This cannot be undone.`)) {
      return;
    }

    this.deleting.set(true);
    this.deleteError.set(null);

    this.movieService.deleteMovie(movie.id).subscribe({
      next: () => {
        this.snackBar.open(`"${movie.name}" was deleted.`, 'OK', { duration: 4000 });
        void this.router.navigate(['/movies']);
      },
      error: (error: unknown) => {
        this.deleting.set(false);
        this.deleteError.set(apiErrorMessage(error, 'Could not delete the movie.'));
      },
    });
  }
}

import { Component, ElementRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { apiErrorMessage } from '../../../core/api';
import { MovieInput } from '../../../core/models/movie';
import { MovieService } from '../../../core/services/movie.service';
import { integer, notBlank, notInFuture } from './movie-validators';

/** Column sizes from the MySQL `movies` table. */
export const NAME_MAX = 255;
export const CATEGORY_MAX = 100;
export const IMAGE_URL_MAX = 500;

/** One component for both /movies/new and /movies/:id/edit. */
@Component({
  selector: 'app-movie-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './movie-form.html',
  styleUrl: './movie-form.scss',
})
export class MovieForm implements OnInit {
  private readonly movieService = inject(MovieService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Set from the URL on the edit page; undefined on the "new movie" page. */
  readonly id = input<string>();
  readonly isEdit = computed(() => this.id() !== undefined);

  readonly currentYear = new Date().getFullYear();
  readonly limits = { name: NAME_MAX, category: CATEGORY_MAX, imageUrl: IMAGE_URL_MAX };

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);

  /** A typed reactive form: TypeScript knows `year` is number | null, `name` is string, and so on. */
  readonly form = this.fb.group({
    name: ['', [Validators.required, notBlank, Validators.maxLength(NAME_MAX)]],
    year: this.fb.control<number | null>(null, [Validators.required, integer, Validators.min(1), notInFuture]),
    category: ['', [Validators.required, notBlank, Validators.maxLength(CATEGORY_MAX)]],
    image_url: ['', [Validators.maxLength(IMAGE_URL_MAX)]],
    description: [''],
  });

  /** Existing categories, offered as suggestions so the user reuses the same spelling. */
  private readonly categories = toSignal(this.movieService.getCategories().pipe(catchError(() => of<string[]>([]))), {
    initialValue: [],
  });
  private readonly categoryText = toSignal(
    this.form.controls.category.valueChanges.pipe(startWith(''), map((value) => value.toLowerCase())),
    { initialValue: '' },
  );
  readonly categorySuggestions = computed(() =>
    this.categories().filter((category) => category.toLowerCase().includes(this.categoryText())),
  );

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.loading.set(true);
    this.movieService.getMovie(Number(id)).subscribe({
      next: (movie) => {
        this.form.setValue({
          name: movie.name,
          year: movie.year,
          category: movie.category,
          image_url: movie.image_url ?? '',
          description: movie.description ?? '',
        });
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadError.set(apiErrorMessage(error, 'Could not load the movie.'));
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    const value = this.form.getRawValue();
    const movie: MovieInput = {
      name: value.name.trim(),
      year: Number(value.year),
      category: value.category.trim(),
      image_url: value.image_url.trim() || null,
      description: value.description.trim() || null,
    };

    this.saving.set(true);
    this.saveError.set(null);

    const id = this.id();
    const request =
      id === undefined
        ? this.movieService.createMovie(movie).pipe(map((response) => response.movieId))
        : this.movieService.updateMovie(Number(id), movie).pipe(map(() => Number(id)));

    request.subscribe({
      next: (movieId) => {
        this.snackBar.open(id === undefined ? 'Movie added.' : 'Changes saved.', 'OK', { duration: 4000 });
        void this.router.navigate(['/movies', movieId]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveError.set(apiErrorMessage(error, 'Could not save the movie.'));
      },
    });
  }

  /** Accessibility: put the cursor in the first field that needs fixing. */
  private focusFirstInvalidField(): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.ng-invalid[formControlName]')?.focus());
  }
}

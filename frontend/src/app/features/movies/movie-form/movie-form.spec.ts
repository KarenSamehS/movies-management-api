import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MovieService } from '../../../core/services/movie.service';
import { makeMovie } from '../../../../testing/test-helpers';
import { MovieForm } from './movie-form';

describe('MovieForm', () => {
  let fixture: ComponentFixture<MovieForm>;
  let component: MovieForm;
  const movieService = {
    getCategories: vi.fn(() => of(['Drama', 'Sci-Fi'])),
    getMovie: vi.fn(() => of(makeMovie(7, { name: 'Arrival', year: 2016, category: 'Sci-Fi' }))),
    createMovie: vi.fn(() => of({ message: 'ok', movieId: 42 })),
    updateMovie: vi.fn(() => of({ message: 'ok' })),
  };

  async function create(id?: string): Promise<void> {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [MovieForm],
      providers: [provideRouter([]), { provide: MovieService, useValue: movieService }],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieForm);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    component = fixture.componentInstance;
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await fixture.whenStable();
  }

  it('does not call the API when required fields are empty, and shows errors', async () => {
    await create();

    component.submit();
    await fixture.whenStable();

    expect(movieService.createMovie).not.toHaveBeenCalled();
    const errors = [...(fixture.nativeElement as HTMLElement).querySelectorAll('mat-error')].map((e) => e.textContent?.trim());
    expect(errors).toEqual(['Name is required.', 'Year is required.', 'Category is required.']);
  });

  it('rejects a year in the future, like the API does', async () => {
    await create();
    component.form.controls.year.setValue(new Date().getFullYear() + 1);

    expect(component.form.controls.year.hasError('future')).toBe(true);
  });

  it('creates a movie with trimmed values and empty optional fields as null', async () => {
    await create();
    component.form.setValue({ name: '  Arrival ', year: 2016, category: 'Sci-Fi', image_url: '', description: ' ' });

    component.submit();

    expect(movieService.createMovie).toHaveBeenCalledWith({
      name: 'Arrival',
      year: 2016,
      category: 'Sci-Fi',
      image_url: null,
      description: null,
    });
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/movies', 42]);
  });

  it('loads the movie into the form on the edit page and saves with PUT', async () => {
    await create('7');

    expect(movieService.getMovie).toHaveBeenCalledWith(7);
    expect(component.form.controls.name.value).toBe('Arrival');

    component.submit();
    expect(movieService.updateMovie).toHaveBeenCalledWith(7, expect.objectContaining({ name: 'Arrival' }));
  });
});

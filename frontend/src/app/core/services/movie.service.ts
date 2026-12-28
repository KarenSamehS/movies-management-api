import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE } from '../api';
import { CreateMovieResponse, Movie, MovieFilters, MovieInput } from '../models/movie';

/** All calls to the /api/movies endpoints live here, so components never build URLs. */
@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE}/movies`;

  /** GET /api/movies, sending only the filters that have a value. */
  getMovies(filters: MovieFilters = {}): Observable<Movie[]> {
    let params = new HttpParams();
    const name = filters.name?.trim();
    const category = filters.category?.trim();

    if (name) {
      params = params.set('name', name);
    }
    if (filters.year) {
      params = params.set('year', filters.year);
    }
    if (category) {
      params = params.set('category', category);
    }

    return this.http.get<Movie[]>(this.url, { params });
  }

  /**
   * The API has no categories endpoint, so we read them from the full movie list.
   * Sorted A to Z, without duplicates.
   */
  getCategories(): Observable<string[]> {
    return this.getMovies().pipe(
      map((movies) => [...new Set(movies.map((movie) => movie.category))].sort((a, b) => a.localeCompare(b))),
    );
  }

  getMovie(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${this.url}/${id}`);
  }

  createMovie(movie: MovieInput): Observable<CreateMovieResponse> {
    return this.http.post<CreateMovieResponse>(this.url, movie);
  }

  updateMovie(id: number, movie: MovieInput): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.url}/${id}`, movie);
  }

  deleteMovie(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.url}/${id}`);
  }
}

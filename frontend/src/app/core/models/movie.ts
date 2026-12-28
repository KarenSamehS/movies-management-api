/** A movie exactly as the API returns it (one row of the `movies` table). */
export interface Movie {
  id: number;
  name: string;
  image_url: string | null;
  description: string | null;
  year: number;
  category: string;
}

/** The body the API expects for POST /api/movies and PUT /api/movies/:id. */
export type MovieInput = Omit<Movie, 'id'>;

/** Query parameters supported by GET /api/movies. All are optional. */
export interface MovieFilters {
  name?: string;
  year?: number | null;
  category?: string;
}

/** Response of POST /api/movies. */
export interface CreateMovieResponse {
  message: string;
  movieId: number;
}

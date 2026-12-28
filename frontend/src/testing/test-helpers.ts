import { Movie } from '../app/core/models/movie';

/** Builds a fake (unsigned) JWT whose payload expires `secondsFromNow` seconds from now. */
export function fakeToken(secondsFromNow = 3600): string {
  const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
  const exp = Math.floor(Date.now() / 1000) + secondsFromNow;
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ id: 1, exp })}.signature`;
}

export function makeMovie(id: number, overrides: Partial<Movie> = {}): Movie {
  return {
    id,
    name: `Movie ${id}`,
    image_url: null,
    description: null,
    year: 2000 + (id % 20),
    category: 'Drama',
    ...overrides,
  };
}

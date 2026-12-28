import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

// loadComponent = lazy loading: each page's code is downloaded only when it is first opened.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'movies' },
  {
    path: 'movies',
    title: 'Movies',
    loadComponent: () => import('./features/movies/movie-list/movie-list').then((m) => m.MovieList),
  },
  {
    path: 'movies/new',
    title: 'Add movie',
    canActivate: [authGuard],
    loadComponent: () => import('./features/movies/movie-form/movie-form').then((m) => m.MovieForm),
  },
  {
    path: 'movies/:id',
    title: 'Movie details',
    loadComponent: () => import('./features/movies/movie-detail/movie-detail').then((m) => m.MovieDetail),
  },
  {
    path: 'movies/:id/edit',
    title: 'Edit movie',
    canActivate: [authGuard],
    loadComponent: () => import('./features/movies/movie-form/movie-form').then((m) => m.MovieForm),
  },
  {
    path: 'login',
    title: 'Log in',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Sign up',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];

# How this app works: Angular concepts, phase by phase

Read this next to the code. Each phase says which Angular idea it uses, why, and which
file to open. If you already know React, the "In React terms" lines map the idea to
something familiar.

---

## Phase 0: Project setup

**Angular CLI.** `ng new` created the project, `ng add @angular/material` added Material,
`ng add angular-eslint` added linting. `ng serve`, `ng test`, `ng lint`, `ng build` run everything.
In React terms: like Vite + your own choice of router, forms and test libraries, but Angular
ships all of these in one framework.

**Standalone components.** Every component lists what it uses in its own `imports: [...]`
(for example `MatButtonModule`, `RouterLink`). There are no `NgModule` files. This is the
modern Angular style. Look at the `@Component({...})` block at the top of any component.

**Strict TypeScript and strict templates.** `tsconfig.json` has `"strict": true` and
`"strictTemplates": true`, so mistakes in HTML templates (wrong property names, wrong types)
fail the build instead of failing at runtime.

**Bootstrapping.** `src/main.ts` starts the app with `bootstrapApplication(App, appConfig)`.
`src/app/app.config.ts` is where app-wide things are registered ("providers"): the router,
`HttpClient`, and the interceptor.

**Dev proxy instead of CORS.** `proxy.conf.json` tells `ng serve` to forward `/api/...` to
`http://localhost:3000`. The browser thinks everything comes from port 4200, so there is no
cross-origin request and the API did not need the `cors` package.

---

## Phase 1: Movie list with search, filters and pagination

File: `src/app/features/movies/movie-list/movie-list.ts` (+ `.html`)

**Services and dependency injection.** The component never calls `fetch`. It asks Angular
for a `MovieService` with `inject(MovieService)`. The service (`core/services/movie.service.ts`)
is marked `@Injectable({ providedIn: 'root' })`, which means Angular creates one shared copy
for the whole app. Benefit: components stay small, and tests can swap in a fake service.
In React terms: like a custom hook or a context that provides an API client.

**HttpClient returns Observables.** `this.http.get<Movie[]>(url, { params })` does not send
anything until someone subscribes. `HttpParams` builds the query string; the service only
adds `name`, `year`, `category` when they have a value.

**Reactive form for the filters.** `this.fb.group({ name: '', year: null, category: '' })`
creates a `FormGroup`. In the HTML, `[formGroup]="filters"` and `formControlName="name"` connect
the inputs to it. `filters.valueChanges` is an Observable that emits every time the user types.

**The RxJS pipeline** (the most important part of this page):

```
filters.valueChanges
  -> debounceTime(300)     wait until the user stops typing for 300 ms
  -> tap(reset to page 1)
  -> switchMap(call API)   if a new search starts, cancel the old request
  -> map / catchError / startWith  turn the result into { status: loading | loaded | error }
```

`switchMap` is the key operator: without it, a slow old request could arrive after a fast
new one and show the wrong results.

**Signals.** `toSignal(...)` turns that Observable into a signal. A signal is a value you read
by calling it: `status()`, `movies()`. `computed(() => ...)` makes a value that updates
automatically when the signals it reads change, for example `pagedMovies` is recomputed when
`movies()` or `pageIndex()` changes. In React terms: `signal` is like `useState`, `computed` is
like `useMemo`, but Angular tracks the dependencies for you, so there is no dependency array.

**Built-in control flow in templates.** `@switch (status())`, `@if`, `@for (... ; track movie.id)`.
`track` tells Angular how to recognise each item, like `key` in React.

**Client-side pagination.** The API returns every match, so `pagedMovies` slices 12 at a time
and `<mat-paginator>` changes `pageIndex`.

---

## Phase 2: Movie details page and routing

Files: `src/app/app.routes.ts`, `features/movies/movie-detail/movie-detail.ts`

**Routes.** `app.routes.ts` is a list of `{ path, component }`. `movies/:id` has a parameter.
`'**'` catches every unknown URL and shows the "Page not found" page.

**Lazy loading.** Each route uses `loadComponent: () => import(...)`. The code for a page is
downloaded only the first time you open it, so the first load is smaller. You can see the
separate chunks (`movie-detail`, `login`, ...) in the output of `ng build`.

**Route parameters as inputs.** Because `app.config.ts` uses `withComponentInputBinding()`,
the `:id` in the URL arrives in the component as `readonly id = input.required<string>()`.
`toObservable(this.id)` + `switchMap` reloads the movie if the id changes.

**Navigation.** In templates: `routerLink="/movies"` or `[routerLink]="['/movies', movie.id]"`.
In code: `this.router.navigate(['/movies'])`. `<router-outlet />` in `app.html` is where the
current page is shown.

---

## Phase 3: Sign-up, login, JWT interceptor, route guard

Files: `core/services/auth.service.ts`, `core/interceptors/auth.interceptor.ts`,
`core/guards/auth.guard.ts`, `features/auth/*`

**Where the token lives.** `AuthService` saves the JWT and user in `localStorage` (so a refresh
keeps you logged in) and in signals (so the toolbar updates instantly). `isLoggedIn` is a
`computed` signal. `asReadonly()` lets components read the user but not change it.

**Expiry check.** A JWT's middle part is base64 JSON with an `exp` time. `isExpired()` reads it
so the app logs out on time. The app does not verify the signature; only the API can do that.

**HTTP interceptor.** A function that runs for every `HttpClient` request, registered once in
`app.config.ts` with `withInterceptors([authInterceptor])`. It:

1. clones the request and adds `Authorization: Bearer <token>` (requests are immutable, so you
   `clone` them), only for URLs that start with `/api` so the token never leaks to other sites;
2. watches the response: on `401` it clears the session and sends the user to `/login`.

In React terms: like an axios interceptor.

**Route guard.** `authGuard` is a `CanActivateFn` used on `movies/new` and `movies/:id/edit`.
It returns `true` (go on) or a `UrlTree` (go to `/login?returnUrl=/movies/new` instead).
After login, the page reads `returnUrl` and sends you back. `safeReturnUrl()` only accepts
paths inside the app, so a link cannot redirect users to another website.

**Important:** the guard only hides pages. The real protection is on the API: `POST`, `PUT`
and `DELETE` check the token in `middleware/authenticate.js`.

---

## Phase 4: Reactive forms to add and edit movies

Files: `features/movies/movie-form/movie-form.ts`, `movie-validators.ts`

**Typed reactive forms.** `NonNullableFormBuilder` builds a form where TypeScript knows each
field's type (`name: string`, `year: number | null`). `form.getRawValue()` returns a typed object.

**Validators that copy the API rules** (from `validateMovie.js` and the table columns):

| Field        | Angular validators                                         | API / database rule                  |
| ------------ | ---------------------------------------------------------- | ------------------------------------ |
| name         | `required`, `notBlank`, `maxLength(255)`                   | required, non-empty string, VARCHAR(255) |
| year         | `required`, `integer`, `min(1)`, `notInFuture`             | positive integer, not in the future  |
| category     | `required`, `notBlank`, `maxLength(100)`                   | required, non-empty string, VARCHAR(100) |
| image_url    | `maxLength(500)`                                           | optional, VARCHAR(500)               |
| description  | none                                                       | optional, TEXT                       |

`notBlank`, `integer` and `notInFuture` are **custom validators**: plain functions that get a
control and return `null` (valid) or an error object like `{ future: { max: 2026 } }`. The
template shows a message with `form.controls.year.hasError('future')`.

**Cross-field validator.** On the sign-up page, `passwordsMatch` is attached to the whole
`FormGroup`, because it needs two fields at once.

**One form for create and edit.** The `id` input is `undefined` on `/movies/new` and set on
`/movies/:id/edit`. In edit mode `ngOnInit` loads the movie and calls `form.setValue(...)`;
on submit it calls `updateMovie` (PUT) instead of `createMovie` (POST).

**Server errors still matter.** If the API rejects something, its `{ message }` is shown
(`apiErrorMessage()` in `core/api.ts`).

---

## Phase 5: Loading and error states, accessibility

**Loading / error / empty.** Every page that loads data has three states, shown with
`@switch`: a spinner, an error box with `role="alert"` (screen readers announce it right away),
and the data. The movie list also has a "Try again" button (a `Subject` that re-runs the
pipeline) and a "No movies match" message.

**Accessibility we added:**

- every input has a visible `<mat-label>`, which is linked to the input for screen readers;
- after each page change, focus moves to the page's `<h1>` (`app.ts`), so keyboard and
  screen-reader users know the page changed;
- a "Skip to main content" link is the first thing you reach with Tab;
- on an invalid submit, focus goes to the first field with an error;
- the result count uses `aria-live="polite"` so screen readers hear "5 movies found";
- decorative icons have `aria-hidden="true"`; posters have `alt` text;
- the ESLint config includes Angular's template accessibility rules.

---

## Phase 6: Tests and linting

Run `npm test`. Angular 22 uses **Vitest** with `TestBed`.

- **Service tests** (`movie.service.spec.ts`, `auth.service.spec.ts`) use
  `provideHttpClientTesting()` and `HttpTestingController`: no real server; the test checks
  which URL/method/params were requested and then answers with `flush(...)`.
- **Interceptor test** checks that the header is added only when logged in, never to other
  sites, and that a 401 logs you out.
- **Guard test** runs the guard with `TestBed.runInInjectionContext` and checks the redirect.
- **Component tests** (`movie-list.spec.ts`, `movie-form.spec.ts`, `app.spec.ts`) give the
  component a fake `MovieService`, render it, and check the HTML: pagination, error state,
  validation messages, what gets sent on submit.
- **Validator tests** call the validator functions directly.

`npm run lint` runs ESLint with the `angular-eslint` rules for TypeScript and templates.

---

## Changes made to the Movies API for this project

The API had no users, login or JWT, so these were added (in the back end, at the root of this repo):

- `users` table (`database/schema.sql`), passwords stored as **bcrypt** hashes, never plain text;
- `POST /api/auth/register` and `POST /api/auth/login`, both return `{ token, user }`;
- `middleware/authenticate.js` checks `Authorization: Bearer <token>` with `jsonwebtoken`;
  `POST`, `PUT` and `DELETE /api/movies` now require it;
- Swagger docs for the new endpoints, with a "bearerAuth" Authorize button;
- fixed a bug: `server.js` called `app.listen(3000)` twice, which crashed the server with
  "port already in use" as soon as MySQL connected;
- `database/seed.sql` with sample movies, and `.env.example`.

---

## Interview questions you should be able to answer

1. What is the difference between a signal and an Observable? When do you use each here?
2. Why `switchMap` and not `mergeMap` for the search box?
3. What does the interceptor do, and why does it check the URL before adding the token?
4. If someone deletes the route guard, can they delete movies? (No: the API checks the token.)
5. Why does the form validate on the client if the API validates too?
6. Why is the token's expiry checked in the browser if the browser cannot verify the signature?
7. What does `providedIn: 'root'` mean?
8. What does lazy loading change in the build output?
9. How do you test a service that uses `HttpClient` without a server?
10. Where is the JWT stored, and what is the risk of `localStorage` (XSS) compared with an
    HttpOnly cookie?

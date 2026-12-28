# Movies (Angular)

A web app for browsing and managing movies. It is the front end for the
Movies Management API in the parent folder of this repo (Node.js, Express, MySQL, JWT).

What you can do:

- Browse all movies, search by name, filter by year and category, and page through the results.
- Open a movie to see its details.
- Sign up and log in.
- When logged in: add, edit and delete movies.

Built with Angular 22 (standalone components, signals, typed reactive forms),
Angular Material, RxJS, and Vitest for unit tests.

## How to run it

You need Node.js 22 or newer, and the Movies API running on `http://localhost:3000`
(see "Running the Application" in the main README, one folder up).

```bash
cd frontend
npm install
npm start
```

Then open <http://localhost:4200>.

`npm start` runs `ng serve`, which also forwards every request that starts with `/api`
to `http://localhost:3000` (see `proxy.conf.json`). The browser only ever talks to
port 4200, so the API does not need CORS for local development.

## Other commands

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm test`      | Runs the unit tests (Vitest)     |
| `npm run lint`  | Checks the code with ESLint      |
| `npm run build` | Builds the app into `dist/`      |

## The API it uses

| Method | Endpoint              | Used for                  | Login needed |
| ------ | --------------------- | ------------------------- | ------------ |
| GET    | `/api/movies`         | List, search and filter   | No           |
| GET    | `/api/movies/:id`     | Movie details             | No           |
| POST   | `/api/movies`         | Add a movie               | Yes          |
| PUT    | `/api/movies/:id`     | Edit a movie              | Yes          |
| DELETE | `/api/movies/:id`     | Delete a movie            | Yes          |
| POST   | `/api/auth/register`  | Sign up                   | No           |
| POST   | `/api/auth/login`     | Log in                    | No           |

Search uses `?name=`, `?year=` and `?category=`. The API returns all matching movies
at once, so the app splits them into pages of 12 in the browser.

After login the API returns a JWT. The app keeps it in `localStorage` and sends it as
`Authorization: Bearer <token>` on every API request.

## Project layout

```
src/app/
  core/        services, models, the HTTP interceptor and the route guard
  features/
    movies/    movie list, movie details, add/edit form
    auth/      login and sign-up pages
  app.routes.ts   all the pages and their URLs
  app.config.ts   app-wide setup (router, HttpClient, interceptor)
```

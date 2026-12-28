# Movies Management API

A RESTful API built with Node.js, Express.js, and MySQL for managing movie records.

This repo also contains an Angular front end for the API in [`frontend/`](frontend/README.md):
browse, search and filter movies, sign up, log in, and add, edit or delete movies.

| Folder | What it is |
|---|---|
| (root) | The API: Node.js, Express, MySQL, JWT, Swagger |
| `frontend/` | The web app: Angular 22, Angular Material, RxJS, Vitest |

## Screenshots

The Angular app's movie list, with search and filters. (Posters are shown as placeholders here.)

![Movie list with search and filters](docs/screenshots/movie-list.png)

| Movie details | Log in |
| --- | --- |
| ![Movie details page](docs/screenshots/movie-details.png) | ![Log-in page](docs/screenshots/login.png) |

The API's Swagger docs at `/api-docs`:

![Swagger API documentation](docs/screenshots/swagger.png)

## Features

- Create, read, update, and delete movies.
- User sign-up and login with hashed passwords (bcrypt) and JWT.
- Creating, updating and deleting movies requires a valid JWT.
- Search movies by name.
- Filter movies by year and category.
- Request logging middleware.
- Input validation and error handling.
- Interactive API documentation using Swagger.

## Technologies Used

- Node.js
- Express.js
- MySQL
- mysql2
- bcryptjs
- jsonwebtoken
- dotenv
- swagger-jsdoc
- swagger-ui-express

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/KarenSamehS/movies-management-api.git
   ```

2. Navigate to the project directory:

   ```bash
   cd movies-management-api
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

## Database Setup

The tables are in `database/schema.sql` (`movies` and `users`).
`database/seed.sql` adds some sample movies.

**Option A: MySQL Workbench.** Run `database/schema.sql`, then (optional) `database/seed.sql`.

**Option B: Docker.** This starts MySQL 8.4 on port 3307 and runs both files automatically
the first time:

```bash
docker run -d --name movies-mysql -p 3307:3306 \
  -e MYSQL_ROOT_PASSWORD=your_mysql_password \
  -v "$(pwd)/database:/docker-entrypoint-initdb.d:ro" \
  mysql:8.4
```

Then use `DB_PORT=3307` in your `.env`.

## Environment Variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=movies_management
DB_PORT=3306
JWT_SECRET=change_me_to_a_long_random_string
JWT_EXPIRES_IN=1h
```

You can copy `.env.example`. Replace `your_mysql_password` with your own MySQL password,
and set `JWT_SECRET` to a long random string (the server will not start without it).

**Note:** Never commit your `.env` file to GitHub.

## API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account, returns a JWT | No |
| POST | `/api/auth/login` | Log in, returns a JWT | No |
| GET | `/api/movies` | Retrieve all movies | No |
| GET | `/api/movies/:id` | Retrieve a movie by ID | No |
| POST | `/api/movies` | Create a new movie | Yes |
| PUT | `/api/movies/:id` | Update a movie | Yes |
| DELETE | `/api/movies/:id` | Delete a movie | Yes |

### Authentication

Register or log in to get a token:

**POST** `/api/auth/register`

```json
{
    "name": "Karen",
    "email": "karen@example.com",
    "password": "at-least-8-characters"
}
```

Both endpoints return:

```json
{
    "token": "<JWT>",
    "user": { "id": 1, "name": "Karen", "email": "karen@example.com" }
}
```

Send the token on protected requests:

```
Authorization: Bearer <JWT>
```

Passwords are stored as bcrypt hashes. Tokens expire after `JWT_EXPIRES_IN` (default 1 hour).
In Swagger, click **Authorize** and paste the token to try the protected endpoints.

### Search and Filtering

The GET all movies endpoint supports optional query parameters:

| Parameter | Description | Example |
|---|---|---|
| name | Search by movie name | `?name=Interstellar` |
| year | Filter by release year | `?year=2014` |
| category | Filter by category | `?category=Sci-Fi` |

You can combine filters:

`GET /api/movies?year=2014&category=Sci-Fi`

### Example Request — Create a Movie

**POST** `/api/movies`

```json
{
    "name": "Interstellar",
    "image_url": "https://example.com/interstellar.jpg",
    "description": "A science fiction movie.",
    "year": 2014,
    "category": "Sci-Fi"
}
```

## API Documentation

Interactive Swagger documentation is available at:

`http://localhost:3000/api-docs`

## Database Schema

The database schema diagram is available in `database-schema.png`.

## Running the Application

1. Make sure MySQL is running.
2. Make sure your database and `.env` file are configured.
3. Start the development server:

   ```bash
   npm run dev
   ```

4. The API will be available at:

   `http://localhost:3000`

5. Open Swagger documentation:

   `http://localhost:3000/api-docs`

6. (Optional) Start the Angular front end in a second terminal:

   ```bash
   cd frontend
   npm install
   npm start
   ```

   Then open `http://localhost:4200`. See [`frontend/README.md`](frontend/README.md).

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the server using Nodemon |
| `npm start` | Start the server normally |

## Request Logging

All incoming HTTP requests are recorded in `log.txt`.

Each entry contains a timestamp, HTTP method, and requested URL.

## Error Responses

The API uses appropriate HTTP status codes:

- `200` — Successful request.
- `201` — Resource created.
- `400` — Invalid request data.
- `401` — Missing, invalid or expired token, or wrong email/password.
- `404` — Resource or route not found.
- `409` — Email already registered.
- `500` — Internal server error.
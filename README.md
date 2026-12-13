# EventHive — Event & Ticket Booking Platform

EventHive is a RESTful backend API for managing community events, ticket reservations, and seat availability. It supports JWT authentication, role-based authorization, event management, and booking cancellation using a modular Express.js architecture and PostgreSQL.

Developed as Assignment 2 for backend development practice.

## Project Links

- **Live API:** [https://event-hive-dusky-kappa.vercel.app](https://event-hive-dusky-kappa.vercel.app/)
- **GitHub Repository:** [Assignment-EventHive](https://github.com/SMFaysalHaque/Assignment-EventHive)
- **Technical Interview Video:** [Technical Videos] (https://drive.google.com/drive/folders/12hE88DqGfEV4IHsUTPJmRuZjTrSer01_?usp=drive_link)

## Features

- User registration and login with bcryptjs password hashing and JWT authentication.
- Attendee and organizer roles with resource ownership checks.
- Public event browsing and case-insensitive search.
- Organizer-only event creation, updating, and deletion.
- Ticket booking with seat availability checks and automatic price calculation.
- Personal booking history and cancellation with seat restoration.
- Database constraints, parameterized SQL, manual validation, and centralized error handling.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Node.js (22 or 24 LTS) | Runtime |
| TypeScript | Strict type checking |
| Express.js 5 | REST API framework |
| PostgreSQL / Neon | Relational database |
| pg | Connection pooling and parameterized SQL |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment configuration |
| tsx | Local development |
| Vercel | Backend deployment |

## Getting Started

### Prerequisites

- Node.js 22 or 24 LTS and npm
- Git
- A PostgreSQL database (for example, Neon)

### Installation

```bash
git clone https://github.com/SMFaysalHaque/Assignment-EventHive.git
cd Assignment-EventHive
npm ci
```

### Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=5000
DATABASE_URL=postgresql://USERNAME:PASSWORD@HOST/DATABASE?sslmode=require
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

| Variable | Description |
| --- | --- |
| `PORT` | Local HTTP server port |
| `DATABASE_URL` | PostgreSQL connection string; use the provider's recommended SSL configuration |
| `JWT_SECRET` | Private signing secret |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |

Never commit `.env` or actual credentials. Configure the same required variables in the deployment environment.

### Database Setup and Local Development

Create a PostgreSQL database and configure its connection string. The application's `initDB()` function initializes the required tables when the local server starts. The root `schema.sql` also documents the table definitions.

```bash
npm run dev
```

Local base URL: `http://localhost:5000`

Type-check the project:

```bash
npx tsc --noEmit
```

Health check: `GET /` on the local or deployed base URL.

## Project Structure

```text
├── src/
│   ├── config/
│   │   └── index.ts
│   ├── db/
│   │   └── index.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   └── globalErrorHandler.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── types/
│   │   └── index.d.ts
│   ├── utils/
│   │   ├── AppError.ts
│   │   └── sendResponse.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── schema.sql
├── package.json
├── tsconfig.json
└── README.md
```

Each feature module contains route, controller, service, repository, and validation files. Requests pass through routing and validation/authentication middleware, then the controller, service, and repository. Repositories execute parameterized SQL through `pg.Pool`; services implement business rules.

## Database Schema

| Table | Fields |
| --- | --- |
| `users` | id, name, email, password, role, created_at, updated_at |
| `events` | id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at |
| `bookings` | id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at |

- `users.email` is unique; roles are restricted to `attendee` and `organizer`.
- Events reference their organizers; bookings reference an event and a user.
- Seat capacity and ticket quantity must be positive; available seats must remain between zero and total capacity.
- Prices are non-negative; monetary values are represented as decimal strings in responses.
- Booking status defaults to `confirmed` and can change to `cancelled`.
- Timestamps are initialized on insert; `updated_at` is refreshed on updates.
- Events with confirmed bookings cannot be deleted; cancelled bookings cascade when their event is deleted.

## Authentication and Roles

Public routes require no token. Protected routes accept either header format:

```http
Authorization: Bearer <JWT_TOKEN>
```

```http
Authorization: <JWT_TOKEN>
```

Obtain the token from the login response. The JWT contains the user's `id` and `role`. Send `Content-Type: application/json` for JSON request bodies.

| Role | Permissions |
| --- | --- |
| Attendee | Browse events, book tickets, view and cancel own bookings |
| Organizer | All attendee permissions except booking own events; create events and update/delete own events |

## API Documentation

**Base URL:** `https://event-hive-dusky-kappa.vercel.app`

The following examples illustrate the API contract. IDs, timestamps, credentials and tokens are sample values; use actual returned IDs and tokens when testing. Choose a future event date when testing bookings.

| Method | Endpoint | Access | Success |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/signup` | Public | 201 |
| POST | `/api/v1/auth/login` | Public | 200 |
| POST | `/api/v1/events` | Organizer | 201 |
| GET | `/api/v1/events` | Public | 200 |
| GET | `/api/v1/events/:id` | Public | 200 |
| PATCH | `/api/v1/events/:id` | Owner organizer | 200 |
| DELETE | `/api/v1/events/:id` | Owner organizer | 200 |
| POST | `/api/v1/bookings` | Authenticated | 201 |
| GET | `/api/v1/bookings` | Authenticated | 200 |
| PATCH | `/api/v1/bookings/:id/cancel` | Booking owner | 200 |

### Authentication Module

#### 1. User Registration

- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:** `role` is optional and defaults to `attendee` when omitted. Only `attendee` and `organizer` are accepted.
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "ExamplePassword123",
    "role": "organizer"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure · `409` email already registered

#### 2. User Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "ExamplePassword123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "<JWT_TOKEN>",
      "user": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer"
      }
    }
  }
  ```
- **Error Cases:** `400` validation failure · `401` invalid email or password (use the same message for both cases)

---

### Events Module

#### 3. Create Event

- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2027-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.00
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2027-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

#### 4. Get All Events (With Optional Search Query)

- **Endpoint:** `GET /api/v1/events` (or `GET /api/v1/events?search=TypeScript`)
- **Access:** Public
- **Query Parameters & Rules:**
  - `search` *(optional)*: Case-insensitive partial match (`ILIKE`) on `title` or `description`. When omitted, return all events ordered by `created_at` descending (newest first).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2027-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
      }
    ]
  }
  ```
  > An empty result returns `200` with `"data": []`.

#### 5. Get Single Event by ID

- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2027-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` invalid id · `404` event not found

#### 6. Update Event

- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event; any other user gets `403`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required).
- **Request Body:**
  ```json
  {
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }
  ```
  >
  > **Business Rule (Seat Adjustment):** Count the confirmed tickets already sold for the event (the sum of `tickets_booked` for its bookings with status `confirmed`). When `total_seats` is updated, set `available_seats = new_total_seats - sold`. If `total_seats` is not part of the request, `available_seats` stays unchanged. If that value would be negative (the new total is lower than the tickets already sold), reject with `400 Bad Request`.
  >
  > *Example:* an event has 50 seats and 10 are sold. Updating `total_seats` to 60 gives `available_seats = 50`.
  >
  > Changing `price` affects only future bookings. Existing bookings keep their original `total_price`.
- **Success Response (200 OK):** *(the example assumes no tickets have been sold yet)*
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2027-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 60,
      "available_seats": 60,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T11:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

#### 7. Delete Event

- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business Rule:** Before deleting, check whether the event has any bookings with status `confirmed`. If any exist, prohibit deletion and return `400 Bad Request` to preserve booking history. Otherwise delete the event. Any remaining `cancelled` bookings of that event are removed together with it (cascade delete).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Error Cases:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

---

### Bookings Module

#### 8. Book Event Tickets

- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Business Rules:**
  1. Find the event by `event_id`. If not found, return `404 Not Found`.
  2. If the event's `organizer_id` equals `req.user.id`, return `403 Forbidden` (organizers cannot book their own events).
  3. If the event `date` has already passed, return `400 Bad Request`.
  4. Check if `available_seats >= tickets_booked`. If insufficient, return `400 Bad Request` (Sold Out / Insufficient seats).
  5. Calculate `total_price = event.price * tickets_booked`.
  6. Decrement `available_seats` on the event and insert the booking record with status `confirmed`.
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

#### 9. Get User Bookings

- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only the bookings of `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Masterclass",
          "date": "2027-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```
- An empty booking history returns `200` with `"data": []`.
- **Error Cases:** `401` missing/invalid token

#### 10. Cancel Booking

- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user, attendee or organizer, who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business Rules:**
  1. Find the booking. If it does not exist, return `404 Not Found`. If it exists but `attendee_id` is not `req.user.id`, return `403 Forbidden`.
  2. If the booking status is already `cancelled`, return `409 Conflict`.
  3. If the event `date` has already passed, return `400 Bad Request` (a booking cannot be cancelled after the event has started).
  4. Update the booking status to `cancelled` and add `tickets_booked` back to the event's `available_seats`.
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## Response Format and Error Handling

Success responses contain `success`, `message`, and `data`. HTTP status codes are sent in the HTTP response, not as an additional JSON field.

Validation error example:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Tickets booked must be a valid positive integer"
    }
  ]
}
```

Business-rule error example:

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

| HTTP Status | Meaning |
| --- | --- |
| 200 | Successful retrieval, login, update, cancellation, or deletion |
| 201 | User, event, or booking created |
| 400 | Invalid input or business-rule violation |
| 401 | Invalid, expired, or missing authentication |
| 403 | Insufficient permissions or ownership violation |
| 404 | Resource not found |
| 409 | Duplicate email or already cancelled booking |
| 500 | Unexpected server error |

## Testing

Use Postman or another HTTP client with the local or live base URL. A typical end-to-end workflow is:

1. Register and log in as an organizer and an attendee.
2. Create a future event as the organizer.
3. Retrieve and search events publicly.
4. Book tickets as the attendee and verify seat deduction and total price.
5. Retrieve the attendee's booking history.
6. Verify ownership restrictions and invalid input responses.
7. Cancel the booking and verify seat restoration.
8. Update and delete the event as its organizer.

The live API test report dated December 8, 2026 reported 58 passing cases, including validation, authorization, seat adjustment, price preservation, and deletion rules. These reported results are not a guarantee of hidden evaluation test outcomes.

## Deployment

The backend is deployed on Vercel and uses Neon PostgreSQL. Set the required environment variables in Vercel and use the project's deployment configuration. After changing credentials or configuration, redeploy and verify the live API again.

## Known Limitation

Booking creation and cancellation use separate database queries without explicit transactions or concurrency management. Concurrent requests or a failure between queries may cause inconsistent booking and seat data.

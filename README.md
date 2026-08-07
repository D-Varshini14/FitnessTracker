# FitTrack — Simple Fitness Tracker

A full-stack web app for tracking daily fitness activities, workouts, nutrition, and weight
progress.

**Stack**
- Frontend: Next.js (Pages Router) + TypeScript + Tailwind CSS
- Backend: Django + Django REST Framework
- Database: PostgreSQL
- Auth: JWT (via `djangorestframework-simplejwt`)

```
fittrack/
├── backend/     Django REST API
├── frontend/    Next.js app
└── database/    Reference SQL schema
```

---

## 1. Backend setup (Django)

### Prerequisites
- Python 3.11+
- PostgreSQL 14+ running locally (or accessible remotely)

### Steps

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# edit .env with your DB credentials and a real DJANGO_SECRET_KEY

# create the database (adjust to your local postgres setup)
createdb fittrack

python manage.py migrate
python manage.py createsuperuser     # optional, or use the seeded admin below
python manage.py seed_data           # optional — creates sample users/workouts/logs

python manage.py runserver           # http://localhost:8000
```

### Seeded sample accounts (after `seed_data`)
| Role  | Username | Password      |
|-------|----------|---------------|
| Admin | `admin`  | `Admin@12345` |
| User  | `demo`   | `Demo@12345`  |

The Django admin site is available at `http://localhost:8000/admin/`.

---

## 2. Frontend setup (Next.js)

### Prerequisites
- Node.js 18+

### Steps

```bash
cd frontend
npm install

cp .env.example .env.local
# NEXT_PUBLIC_API_BASE_URL should point at your running backend, e.g.
# NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api

npm run dev                          # http://localhost:3000
```

Log in with the seeded `demo` / `Demo@12345` account, or register a new account. Admin
features (Admin Dashboard, managing users/workouts) require the `admin` account or a user
whose `role` is set to `admin`.

---

## 3. Database

`database/schema.sql` documents the table structure created by Django's migrations (for
reference — you don't need to run it manually; `python manage.py migrate` creates everything).

Tables: `accounts_user`, `profiles_profile`, `workouts_workout`, `workouts_workouthistory`,
`nutrition_meal`, `nutrition_waterlog`, `weight_weightlog` (plus Django's built-in
auth/session/admin tables).

---

## 4. REST API overview

All endpoints are prefixed with `/api/`. Authenticated requests need
`Authorization: Bearer <access_token>`.

### Auth
| Method | Endpoint                    | Description                     |
|--------|------------------------------|----------------------------------|
| POST   | `/api/auth/register/`        | Create a new user + profile     |
| POST   | `/api/auth/login/`           | Obtain JWT access/refresh tokens |
| POST   | `/api/auth/login/refresh/`   | Refresh an access token         |
| GET    | `/api/auth/me/`              | Current authenticated user      |
| GET/POST/PUT/DELETE | `/api/auth/admin/users/` | Admin-only: manage users  |

### Profile
| Method | Endpoint            | Description                          |
|--------|----------------------|----------------------------------------|
| GET/PATCH | `/api/profile/me/` | View/update your profile (BMI auto-computed) |

### Dashboard
| Method | Endpoint               | Description                        |
|--------|-------------------------|-------------------------------------|
| GET    | `/api/dashboard/`       | Current user's dashboard summary   |
| GET    | `/api/dashboard/admin/` | Admin-only platform-wide stats     |

### Workouts
| Method | Endpoint                     | Description                              |
|--------|-------------------------------|--------------------------------------------|
| GET    | `/api/workouts/?category=cardio` | List workouts (optionally filter)     |
| GET    | `/api/workouts/{id}/`         | Workout details                          |
| POST/PUT/DELETE | `/api/workouts/{id}/` | Admin-only: manage workouts             |
| GET    | `/api/workouts/history/`      | Current user's completed workout history |
| POST   | `/api/workouts/history/`      | Mark a workout as completed (`{"workout": id}`) |

### Nutrition
| Method | Endpoint                | Description                    |
|--------|---------------------------|---------------------------------|
| GET/POST/PUT/DELETE | `/api/nutrition/meals/` | CRUD your meals        |
| GET/POST/PUT/DELETE | `/api/nutrition/water/` | CRUD your water intake logs |

### Weight Tracking
| Method | Endpoint             | Description                                     |
|--------|------------------------|--------------------------------------------------|
| GET/POST/PUT/DELETE | `/api/weight/logs/` | CRUD your weight logs (also updates your profile's current weight) |

---

## 5. Notes on roles

- New registrations always get `role = "user"`.
- To make a user an admin, set `role = "admin"` on their `accounts_user` row (e.g. via the
  Django admin site, or `python manage.py shell`), or use the seeded `admin` account.
- Admin-only endpoints (`/api/auth/admin/users/`, `/api/dashboard/admin/`, and write access to
  `/api/workouts/`) check for `role == "admin"` or `is_superuser`.

## 6. Coding standards followed

- Simple, conventional Django app-per-domain structure (`accounts`, `profiles`, `workouts`,
  `nutrition`, `weight`, `dashboard`).
- DRF `ModelViewSet`s with router-based URLs for standard CRUD; explicit `APIView`s for
  aggregated dashboard endpoints.
- Frontend: one page per feature, shared `Layout`/`Navbar`/`Modal`/`StatCard`/`ProtectedRoute`
  components, a single typed Axios client (`src/lib/api.ts`) with automatic JWT refresh.
- Tailwind utility classes with a couple of small reusable component classes
  (`.btn-primary`, `.card`, `.input-field`, etc.) defined in `globals.css`.
- Basic error handling on both sides (DRF validation errors surfaced in forms; try/catch
  around API calls in the frontend).

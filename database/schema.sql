-- =====================================================================
-- FitTrack — PostgreSQL Database Schema (reference)
-- This mirrors the Django models exactly. In practice the tables are
-- created by running `python manage.py migrate`, which also sets up
-- Django's own auth/session/admin tables. This file is provided for
-- documentation and for anyone who wants to inspect/create the schema
-- by hand.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Users  (accounts_user) — custom user model extending Django's
-- AbstractUser with a `role` field for simple RBAC.
-- ---------------------------------------------------------------------
CREATE TABLE accounts_user (
    id              BIGSERIAL PRIMARY KEY,
    password        VARCHAR(128) NOT NULL,
    last_login      TIMESTAMPTZ,
    is_superuser    BOOLEAN NOT NULL DEFAULT FALSE,
    username        VARCHAR(150) NOT NULL UNIQUE,
    first_name      VARCHAR(150) NOT NULL DEFAULT '',
    last_name       VARCHAR(150) NOT NULL DEFAULT '',
    email           VARCHAR(254) NOT NULL UNIQUE,
    is_staff        BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    date_joined     TIMESTAMPTZ NOT NULL DEFAULT now(),
    role            VARCHAR(10) NOT NULL DEFAULT 'user'  -- 'user' | 'admin'
);

-- ---------------------------------------------------------------------
-- Profiles  (profiles_profile) — one-to-one with users
-- ---------------------------------------------------------------------
CREATE TABLE profiles_profile (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL UNIQUE REFERENCES accounts_user(id) ON DELETE CASCADE,
    height_cm       DOUBLE PRECISION,
    weight_kg       DOUBLE PRECISION,
    age             INTEGER,
    gender          VARCHAR(10) NOT NULL DEFAULT '',      -- 'male' | 'female' | 'other'
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- NOTE: BMI is NOT stored — it's computed on the fly as weight_kg / (height_m^2)

-- ---------------------------------------------------------------------
-- Workouts  (workouts_workout) — catalog of available workouts
-- ---------------------------------------------------------------------
CREATE TABLE workouts_workout (
    id                  BIGSERIAL PRIMARY KEY,
    title               VARCHAR(150) NOT NULL,
    description         TEXT NOT NULL DEFAULT '',
    category            VARCHAR(20) NOT NULL,              -- 'cardio' | 'strength' | 'yoga'
    difficulty          VARCHAR(20) NOT NULL DEFAULT 'beginner',
    duration_minutes    INTEGER NOT NULL DEFAULT 30,
    calories_burned     INTEGER NOT NULL DEFAULT 0,
    image_url           VARCHAR(200) NOT NULL DEFAULT '',
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- WorkoutHistory  (workouts_workouthistory) — completion log per user
-- ---------------------------------------------------------------------
CREATE TABLE workouts_workouthistory (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES accounts_user(id) ON DELETE CASCADE,
    workout_id      BIGINT NOT NULL REFERENCES workouts_workout(id) ON DELETE CASCADE,
    status          VARCHAR(20) NOT NULL DEFAULT 'completed',
    completed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    notes           VARCHAR(255) NOT NULL DEFAULT ''
);

-- ---------------------------------------------------------------------
-- Meals  (nutrition_meal)
-- ---------------------------------------------------------------------
CREATE TABLE nutrition_meal (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES accounts_user(id) ON DELETE CASCADE,
    name            VARCHAR(150) NOT NULL,
    meal_type       VARCHAR(20) NOT NULL,   -- 'breakfast' | 'lunch' | 'dinner' | 'snack'
    calories        INTEGER NOT NULL DEFAULT 0,
    protein_g       DOUBLE PRECISION NOT NULL DEFAULT 0,
    carbs_g         DOUBLE PRECISION NOT NULL DEFAULT 0,
    fats_g          DOUBLE PRECISION NOT NULL DEFAULT 0,
    date            DATE NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- WaterLogs  (nutrition_waterlog)
-- ---------------------------------------------------------------------
CREATE TABLE nutrition_waterlog (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES accounts_user(id) ON DELETE CASCADE,
    amount_ml       INTEGER NOT NULL,
    date            DATE NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- WeightLogs  (weight_weightlog)
-- ---------------------------------------------------------------------
CREATE TABLE weight_weightlog (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES accounts_user(id) ON DELETE CASCADE,
    weight_kg       DOUBLE PRECISION NOT NULL,
    date            DATE NOT NULL,
    notes           VARCHAR(255) NOT NULL DEFAULT '',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, date)
);

-- ---------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------
CREATE INDEX idx_meal_user_date ON nutrition_meal(user_id, date);
CREATE INDEX idx_waterlog_user_date ON nutrition_waterlog(user_id, date);
CREATE INDEX idx_weightlog_user_date ON weight_weightlog(user_id, date);
CREATE INDEX idx_history_user ON workouts_workouthistory(user_id);
CREATE INDEX idx_workout_category ON workouts_workout(category);

-- =====================================================================
-- In this project the schema above is created and versioned via Django
-- migrations (see backend/*/migrations/0001_initial.py). To provision a
-- fresh database, simply run:
--
--   createdb fittrack
--   python manage.py migrate
--   python manage.py seed_data      -- optional sample data
-- =====================================================================

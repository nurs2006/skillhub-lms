-- SkillHub for Teams — схема PostgreSQL (идемпотентная, применяется scripts/db-migrate.mjs)
-- US-01..US-08, US-14, US-15; НФТ-03, НФТ-04

CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  email           TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  password_hash   TEXT NOT NULL,                       -- bcrypt (НФТ-04)
  role            TEXT NOT NULL CHECK (role IN ('employee', 'mentor', 'admin')),
  mentor_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  locale          TEXT NOT NULL DEFAULT 'kz' CHECK (locale IN ('kz', 'ru')),  -- US-06
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at  TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS users_mentor_idx ON users(mentor_id);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,                          -- SHA-256 от токена; сам токен только в cookie
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);

-- Назначение курса (US-08) и позиция «продолжить с места» (US-05)
CREATE TABLE IF NOT EXISTS enrollments (
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id         TEXT NOT NULL,
  assigned_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  started_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_lesson_id    TEXT,
  last_accessed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);

-- Серверный прогресс по урокам (US-04, НФТ-03)
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id     TEXT NOT NULL,
  lesson_id     TEXT NOT NULL,
  completed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id, lesson_id)
);

-- Журнал действий администратора и наставника (US-15)
CREATE TABLE IF NOT EXISTS audit_log (
  id          BIGSERIAL PRIMARY KEY,
  actor_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  actor_email TEXT,
  action      TEXT NOT NULL,
  entity      TEXT NOT NULL,
  entity_id   TEXT,
  details     JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_created_idx ON audit_log(created_at DESC);

-- ЛЗ 12: вопросы сотрудников и их маршрутизация (ИИ-маршрутизатор с запасным вариантом на правилах)
CREATE TABLE IF NOT EXISTS questions (
  id           BIGSERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id    TEXT NOT NULL,
  lesson_id    TEXT,
  text         TEXT NOT NULL,
  label        TEXT NOT NULL,                 -- interface | data_entry | formulas | formatting | charts | analysis | mentor
  source       TEXT NOT NULL,                 -- llm | rules
  status       TEXT NOT NULL CHECK (status IN ('suggested', 'open', 'answered')),
  answer       TEXT,
  answered_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  answered_at  TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS questions_user_idx ON questions(user_id);
CREATE INDEX IF NOT EXISTS questions_status_idx ON questions(status);

-- US-18: анонимный вопрос. Автор хранится (виден только администратору — журнал, разбор жалоб), наставнику не отдаётся.
ALTER TABLE questions ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN NOT NULL DEFAULT false;

-- ИИ-помощник v2: ответ по материалам курса со ссылками на источники (ADR-0005). NULL — модель не ответила.
ALTER TABLE questions ADD COLUMN IF NOT EXISTS ai_answer TEXT;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS ai_sources JSONB;

-- US-19: FAQ / база знаний с поиском (наполняют наставники и администратор)
CREATE TABLE IF NOT EXISTS faq (
  id          SERIAL PRIMARY KEY,
  question    TEXT NOT NULL,
  answer      TEXT NOT NULL,
  lang        TEXT NOT NULL DEFAULT 'ru' CHECK (lang IN ('kz', 'ru')),
  created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

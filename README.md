# LinguaAI

<p align="center">
  <img src="./docs/readme/hero.svg" alt="LinguaAI animated dashboard preview" width="100%" />
</p>

<p align="center">
  <a href="#quick-start"><img alt="Quick start" src="https://img.shields.io/badge/quick%20start-local%20demo-38bdf8?style=for-the-badge" /></a>
  <img alt="Java" src="https://img.shields.io/badge/Java-21-f97316?style=for-the-badge&logo=openjdk&logoColor=white" />
  <img alt="Spring Boot" src="https://img.shields.io/badge/Spring%20Boot-3.5-6db33f?style=for-the-badge&logo=springboot&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=0f172a" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?style=for-the-badge&logo=vite&logoColor=white" />
</p>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=700&size=24&duration=2800&pause=700&color=38BDF8&center=true&vCenter=true&width=780&lines=AI+English+practice+for+students;Writing+Checker+%2B+Dialogue+Practice;Flashcards%2C+progress%2C+lessons+and+Gemini" alt="Animated LinguaAI feature typing" />
</p>

LinguaAI - это student-only приложение для практики английского языка: короткие YouTube-уроки, AI Writing Checker, диалоговые тренировки, ситуационные кейсы, flashcards и прогресс в одном кабинете.

## Preview

<p align="center">
  <img src="./docs/readme/architecture.svg" alt="LinguaAI architecture diagram" width="900" />
</p>

## Features

- Public landing page с закрытыми feature-карточками для гостей.
- Sign in, sign up и one-click demo login.
- Student dashboard с прогрессом и быстрым доступом к инструментам.
- YouTube course categories: Beginner, Elementary, A1, A2.
- Gemini-powered Writing Checker с исправлениями и рекомендациями.
- Dialogue Practice для ресторанов, аэропорта, отеля и everyday English.
- Situational Cases: генерация 300-word кейсов по уровню и теме.
- Interactive flashcards с review-статусами `known` и `repeat`.
- RU / EN / KZ переключение языка интерфейса.
- Light / dark theme.

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, React Router, Lucide icons |
| Backend | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA |
| Database | PostgreSQL, Flyway migrations, H2 local profile |
| AI | Gemini API with local fallback responses |
| Auth | JWT authentication |

## Quick Start

### 1. Clone and install

```bash
git clone <your-repository-url>
cd <project-folder>
```

### 2. Run backend with local H2

Fastest way to try the project without PostgreSQL:

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

Backend starts on:

```text
http://localhost:8080
```

### 3. Run frontend

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## Demo Account

Use this reviewer account for a quick tour:

```text
Email:    demo@linguaai.com
Password: demo123
```

## PostgreSQL Setup

For a persistent local database:

```sql
create database linguaai;
create user linguaai with encrypted password 'linguaai';
grant all privileges on database linguaai to linguaai;
```

Default backend environment:

```bash
export DATABASE_URL=jdbc:postgresql://localhost:5432/linguaai
export DATABASE_USERNAME=linguaai
export DATABASE_PASSWORD=linguaai
export GEMINI_API_KEY=your_gemini_key
```

Then run:

```bash
cd backend
./mvnw spring-boot:run
```

If `GEMINI_API_KEY` is empty, AI tools still respond with local fallback text so the app remains testable.

## Scripts

Frontend:

```bash
cd frontend
npm run dev
npm run build
npm run preview
```

Backend:

```bash
cd backend
./mvnw spring-boot:run
./mvnw test
```

## API Map

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create student account |
| `POST` | `/api/auth/login` | Login |
| `POST` | `/api/auth/demo-login` | Demo login |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/courses` | Course categories and lessons |
| `POST` | `/api/lessons/{id}/complete` | Mark lesson complete |
| `POST` | `/api/writing-checks` | AI writing feedback |
| `GET` | `/api/writing-checks/history` | Writing history |
| `POST` | `/api/dialogue-sessions` | Start dialogue |
| `POST` | `/api/dialogue-sessions/{id}/messages` | Continue dialogue |
| `POST` | `/api/situational-cases` | Generate case |
| `GET` | `/api/flashcard-decks` | Flashcard decks |
| `POST` | `/api/flashcards/{id}/review` | Review card |
| `POST` | `/api/flashcards/generate` | Generate flashcards |
| `GET` | `/api/progress/me` | Student progress |
| `POST` | `/api/support` | Support assistant |

## Project Structure

```text
.
├── backend
│   ├── src/main/java/com/linguaai
│   │   ├── ai
│   │   ├── auth
│   │   ├── config
│   │   ├── content
│   │   └── user
│   └── src/main/resources/db/migration
├── frontend
│   └── src
│       ├── App.tsx
│       ├── api.ts
│       ├── i18n.ts
│       └── styles.css
└── docs
    └── readme
```

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `8080` | Backend port |
| `FRONTEND_URL` | `http://localhost:5173` | CORS origin |
| `DATABASE_URL` | `jdbc:postgresql://localhost:5432/linguaai` | PostgreSQL JDBC URL |
| `DATABASE_USERNAME` | `linguaai` | Database user |
| `DATABASE_PASSWORD` | `linguaai` | Database password |
| `JWT_SECRET` | local development secret | JWT signing secret |
| `JWT_EXPIRATION_MINUTES` | `1440` | Token lifetime |
| `GEMINI_API_KEY` | empty | Gemini API key |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite-preview` | Gemini model |
| `VITE_API_URL` | `http://127.0.0.1:8080/api` | Frontend API base URL |

## Roadmap Ideas

- Real classroom roles: teacher dashboard, assignments and student groups.
- Speech practice with pronunciation feedback.
- Achievement badges and streaks.
- More CEFR levels and curated content packs.
- Exportable progress reports.

---

<p align="center">
  Built for focused English practice with AI, clean UX and a little sparkle.
</p>

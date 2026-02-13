# Project Setup (Local + Docker)

This project uses Next.js + Prisma + PostgreSQL + NextAuth (Google), and uploads images via Cloudinary.

## 1) Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm (or pnpm/yarn/bun)
- A PostgreSQL instance (local or Docker)
- A Google Cloud OAuth client (Client ID + Client Secret)
- A Cloudinary account (cloud name + upload preset)

## 2) Environment Variables

Create a `.env.local` in the project root with at least:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your_random_secret"
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
```

Notes:
- `DATABASE_URL` is required by Prisma.
- `NEXTAUTH_SECRET` is required for NextAuth JWTs.
- `NEXTAUTH_URL` must match your app URL (use your deployed URL in production).
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are required for Google login.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is required by `next-cloudinary` upload widgets.

## 3) Database Setup (Local)

If you already have Postgres running, skip to migrations.

### Option A: Local Postgres

1. Create a database, user, and password.
2. Set `DATABASE_URL` to the local connection string.

### Option B: Docker Postgres

The repo includes `docker-compose.yml`. It currently uses:

- Service name `postgress` (typo, but works)
- Database user `myuser`, password `mypassword`, database `mydb`

If you keep it as-is:

1. Start the DB:
   ```
   docker compose up -d postgress
   ```
2. Set `DATABASE_URL` to:
   ```
   postgresql://myuser:mypassword@localhost:5432/mydb
   ```

If you want the app container to talk to the DB container, the host should be `postgress` (service name), not `[YOUR_SERVER_IP]`.

## 4) Prisma Migrations + Seed

From the project root:

```
npm install
npx prisma migrate dev --name init
npx prisma db seed
```

This creates tables and seeds example data from `prisma/seed.ts`.

## 5) NextAuth Setup (Google + Roles)

Create a Google OAuth client and add its credentials to `.env.local`.

This app uses role-based routing. Roles are stored in the `User` table as:

- `ADMIN`
- `TEACHER`
- `STUDENT`
- `PARENT`

Role is read in `src/middleware.ts` and used for route access.

### User Provisioning

Users must already exist in the database to sign in. On sign-in, the app:

- Matches the Google email against a `User` record.
- Denies sign-in if no user exists for that email.

Teachers and students created in the UI will create a `User` row with role `TEACHER` or `STUDENT`.
There is no UI to create `ADMIN` or `PARENT` users, so add those via seed or manual DB insert.

## 6) Cloudinary Setup (Image Uploads)

Teacher and student forms use `next-cloudinary` and the upload preset `school`.

You must:

1. Create an unsigned upload preset named `school` in Cloudinary.
2. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` in `.env.local`.

If you use a different preset name, update `uploadPreset="school"` in:

- `src/components/forms/TeacherForm.tsx`
- `src/components/forms/StudentForm.tsx`

## 7) Run the App

```
npm run dev
```

Open `http://localhost:3000`.

## 8) Auth Notes

Authentication is handled by NextAuth with Google OAuth. There are no Clerk webhooks or Clerk dependencies in this repo anymore.

## 9) Docker (App + DB)

The `Dockerfile` runs `npx prisma migrate dev --name init` during image build. That requires a valid `DATABASE_URL` at build time.

If you want to run the app container with Docker Compose, ensure:

- The DB service is reachable from the app container (host `postgress`)
- `DATABASE_URL` is set correctly for the container network
- Migrations are applied after the DB is available

In practice, most people run the app locally (`npm run dev`) and only use Docker for Postgres.

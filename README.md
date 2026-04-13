# Network Explorer

Visualize and manage investor relationship networks through an interactive force-directed graph. Built for VCs, analysts, and anyone mapping complex relationship ecosystems.

## Getting Started

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open `http://localhost:3000` and sign in:

- **Admin** — admin@example.com / admin123
- **Viewer** — user@example.com / user123

## What It Does

- **Network Graph** — Interactive force-directed visualization with zoom, pan, and click-to-explore
- **Entity Management** — Track investors, companies, funds, and people
- **Relationship Mapping** — investments, partnerships, board seats, advisory roles
- **Role-Based Access** — Admins manage data; viewers explore the network
- **Import/Export** — Bulk JSON import and full data export
- **Dark Mode** — System-aware theme switching

## Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16, TypeScript, App Router |
| Database | SQLite (Prisma ORM, swappable to PostgreSQL) |
| Auth | NextAuth.js with JWT sessions |
| Graph | react-force-graph-2d |
| UI | Tailwind CSS, shadcn/ui |
| Validation | Zod |

## API

```
GET/POST   /api/entities          — list, create
GET/PUT/DEL /api/entities/:id     — read, update, delete
GET/POST   /api/relationships     — list, create
GET/PUT/DEL /api/relationships/:id
GET        /api/graph             — nodes + links for visualization
POST       /api/import            — bulk JSON import (admin)
GET        /api/export            — full data export (admin)
GET/POST   /api/admin/users       — user management (admin)
```

## PostgreSQL

Switch from SQLite by changing the provider in `prisma/schema.prisma` to `postgresql`, updating `DATABASE_URL` in `.env`, and running `npx prisma migrate dev`.

A `docker-compose.yml` is included for local PostgreSQL.

## License

MIT

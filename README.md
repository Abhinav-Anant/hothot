# LeoPrime Hotspot Management System

A full-stack web application for managing MikroTik hotspot services — generate access codes, monitor active sessions, and manage multiple routers from a single admin dashboard.

Built with **Next.js 14**, **Prisma ORM**, **PostgreSQL**, and **MikroTik REST API**.

---

## Features

- **Customer Portal** — Simple landing page where users enter a 6-character code to get internet access
- **Admin Dashboard** — Real-time overview with code statistics, session counts, router status, and activity log
- **Code Generation** — Bulk generate hotspot voucher codes with configurable speed limits and validity periods
- **Code Management** — View, search, filter, and revoke access codes
- **Multi-Router Support** — Add and manage multiple MikroTik routers from the admin panel
- **Active Session Monitor** — Live view of connected users across all routers with disconnect capability
- **Session History** — Historical log of all hotspot sessions with data usage stats
- **Network ID Support** — Associate routers with private network IDs (e.g., ZeroTier) for organized management

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Framework  | Next.js 14 (App Router)           |
| Language   | TypeScript                        |
| Database   | PostgreSQL                        |
| ORM        | Prisma                            |
| Auth       | NextAuth.js (Credentials)         |
| Styling    | Tailwind CSS                      |
| Charts     | Recharts                          |
| Animations | Framer Motion                     |
| Router API | MikroTik RouterOS REST API (HTTP) |

---

## Prerequisites

- **Node.js** >= 18.x
- **Yarn** (v1 or v3+)
- **PostgreSQL** database
- **MikroTik RouterOS** v7+ with REST API enabled

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Abhinav-Anant/hothot.git
cd hothot
```

### 2. Install dependencies

```bash
yarn install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

| Variable            | Description                                         |
|---------------------|-----------------------------------------------------|
| `DATABASE_URL`      | PostgreSQL connection string                        |
| `NEXTAUTH_SECRET`   | Random secret for session encryption (`openssl rand -base64 32`) |
| `NEXTAUTH_URL`      | Base URL of your app (e.g., `http://localhost:3000`)|
| `MIKROTIK_HOST`     | MikroTik router IP (legacy, routers are now managed via admin) |
| `MIKROTIK_USERNAME` | MikroTik API username                               |
| `MIKROTIK_PASSWORD` | MikroTik API password                               |

### 4. Set up the database

```bash
# Generate Prisma client
yarn prisma generate

# Push schema to database
yarn prisma db push

# Seed initial admin user and config
yarn prisma db seed
```

This creates:
- Admin user: `admin@leoprime.com` / `Admin@LeoPrime2026`
- Default system configuration entries

### 5. Run the development server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) for the customer portal.  
Open [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin dashboard.

---

## MikroTik Router Setup

### Enable REST API on RouterOS

1. Ensure your MikroTik is running **RouterOS v7.1+**
2. Enable the REST API service:
   ```
   /ip/service/set www-ssl disabled=no
   # Or for HTTP (not recommended for production):
   /ip/service/set www disabled=no
   ```
3. Create a dedicated API user:
   ```
   /user/add name=hotspot-api password=strong-password group=full
   ```
4. Ensure the Hotspot server is configured on the appropriate interface

### Adding Routers via Admin Panel

1. Log in to the admin dashboard
2. Navigate to **Routers** page
3. Click **Add Router** and enter:
   - Name (e.g., "Main Office Router")
   - Host IP address (e.g., `192.168.10.1` or ZeroTier IP)
   - API Username and Password
   - Location (optional)
   - Network ID (optional — for ZeroTier or other overlay networks)
4. Use **Test Connection** to verify connectivity before saving

---

## Production Deployment

### Build for production

```bash
yarn build
```

### Start production server

```bash
yarn start
```

### Deploy with Docker (optional)

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn prisma generate
RUN yarn build

EXPOSE 3000
CMD ["yarn", "start"]
```

### Environment Variables for Production

- Set `NEXTAUTH_URL` to your production domain (e.g., `https://hotspot.leoprime.in`)
- Use a strong, unique `NEXTAUTH_SECRET`
- Ensure `DATABASE_URL` points to your production PostgreSQL instance
- MikroTik routers should be reachable from the production server (consider ZeroTier for remote access)

---

## Project Structure

```
├── app/
│   ├── page.tsx                    # Customer-facing code entry portal
│   ├── layout.tsx                  # Root layout with providers
│   ├── providers.tsx               # NextAuth + Theme providers
│   ├── admin/
│   │   ├── login/page.tsx          # Admin login
│   │   ├── dashboard/page.tsx      # Dashboard overview
│   │   ├── codes/
│   │   │   ├── generate/page.tsx   # Bulk code generation
│   │   │   └── manage/page.tsx     # Code management & search
│   │   ├── routers/page.tsx        # Multi-router CRUD management
│   │   └── sessions/
│   │       ├── active/page.tsx     # Live session monitor
│   │       └── history/page.tsx    # Session history log
│   └── api/
│       ├── auth/[...nextauth]/     # NextAuth handler
│       ├── signup/                 # Admin user creation
│       ├── codes/
│       │   ├── generate/           # Code generation API
│       │   ├── list/               # Code listing with filters
│       │   ├── validate/           # Customer code validation
│       │   └── revoke/             # Code revocation
│       ├── routers/
│       │   ├── create/             # Add router
│       │   ├── update/             # Edit router
│       │   ├── delete/             # Remove router
│       │   ├── list/               # List routers
│       │   └── test/               # Test router connection
│       ├── sessions/
│       │   ├── active/             # Active sessions from all routers
│       │   ├── disconnect/         # Disconnect specific session
│       │   └── history/            # Session history
│       └── stats/dashboard/        # Dashboard statistics
├── components/
│   ├── admin-nav.tsx               # Admin navigation bar
│   ├── ui/                         # Reusable UI components (shadcn)
│   └── theme-provider.tsx          # Dark/light theme support
├── lib/
│   ├── mikrotik.ts                 # MikroTik REST API client
│   ├── network.ts                  # Network ID validation
│   ├── code-generator.ts           # Code generation utilities
│   ├── auth-options.ts             # NextAuth configuration
│   ├── db.ts                       # Prisma client singleton
│   └── utils-format.ts             # Formatting helpers
├── prisma/
│   └── schema.prisma               # Database schema
├── scripts/
│   └── seed.ts                     # Database seeding script
└── public/                         # Static assets
```

---

## API Endpoints

| Method | Endpoint                    | Auth     | Description                          |
|--------|-----------------------------|----------|--------------------------------------|
| POST   | `/api/codes/validate`       | Public   | Validate & activate a hotspot code   |
| POST   | `/api/codes/generate`       | Admin    | Generate new hotspot codes           |
| GET    | `/api/codes/list`           | Admin    | List codes with filters & pagination |
| POST   | `/api/codes/revoke`         | Admin    | Revoke an active code                |
| GET    | `/api/sessions/active`      | Admin    | Get active sessions from all routers |
| POST   | `/api/sessions/disconnect`  | Admin    | Disconnect a specific session        |
| GET    | `/api/sessions/history`     | Admin    | Session history with pagination      |
| GET    | `/api/stats/dashboard`      | Admin    | Dashboard statistics & router status |
| POST   | `/api/routers/create`       | Admin    | Add a new router                     |
| PUT    | `/api/routers/update`       | Admin    | Update router configuration          |
| DELETE | `/api/routers/delete`       | Admin    | Remove a router                      |
| GET    | `/api/routers/list`         | Admin    | List all configured routers          |
| POST   | `/api/routers/test`         | Admin    | Test router connectivity             |
| POST   | `/api/signup`               | Public   | Create a new admin account           |

---

## License

This project is proprietary software developed for LeoPrime.

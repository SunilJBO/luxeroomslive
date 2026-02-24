# LuxeRooms Live

Hotel operations dashboard for managing room availability, occupancy, and revenue across multiple properties.

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4
- **Backend**: Convex (real-time database + serverless functions)
- **Icons**: lucide-react
- **Auth**: Token-based PIN authentication with role-based access

## Project Structure

```
convex/              # Backend functions & schema
  schema.ts          # Database schema (hotels, rooms, roomStatus, users, sessions)
  auth.ts            # Login/logout/session validation
  hotels.ts          # Hotel CRUD
  rooms.ts           # Room CRUD
  roomTypes.ts       # Room type CRUD
  availability.ts    # Hotel summaries & room status updates
  reports.ts         # Occupancy, revenue, activity log queries
  users.ts           # User management + self-service profile update
  seed.ts            # Seed data (9 hotels, 100+ rooms, demo users)
  lib/withAuth.ts    # Auth middleware (getAuthUser, requireAuth, requireAdmin)

src/app/
  layout.tsx         # Root layout with Providers
  providers.tsx      # ConvexProvider + SessionProvider
  login/page.tsx     # PIN login page
  (protected)/       # Auth-guarded routes
    page.tsx          # Dashboard (hotel summaries + room dot maps)
    hotels/[hotelId]/ # Hotel room board with status management
    admin/hotels/     # Hotel CRUD (super_admin)
    admin/rooms/      # Room & room type setup (super_admin)
    admin/staff/      # User management (super_admin)
    reports/          # Occupancy, revenue, activity reports (super_admin)
    settings/         # Profile, PIN change, preferences (all users)

src/components/
  ui/index.tsx       # Shared UI: Badge, Button, Input, Select, Card, Modal
  auth/AuthGuard.tsx # Auth redirect wrapper
  layout/Sidebar.tsx # Responsive sidebar navigation

src/lib/
  useSession.tsx     # Session context + hook
  constants.ts       # Room status types, colors, configs
  utils.ts           # cn(), formatDate(), todayISO()
```

## Auth Roles

- `super_admin` - Full access to all hotels and admin features
- `hotel_manager` - Manage assigned hotels
- `staff` - View and update room statuses only

## Development

```bash
npm install
npx convex dev          # Start Convex backend (interactive setup on first run)
npm run dev             # Start Next.js dev server
npx convex run seed:seedAll  # Seed demo data
```

## Demo Credentials

- Admin PIN: `000000`
- Staff PIN: `1234`

## Key Patterns

- **Sparse roomStatus**: No record = vacant_ready. Setting status to vacant_ready deletes the record.
- **Date-based status**: Each room status is tracked per date (YYYY-MM-DD).
- **Token auth**: 64-char tokens stored in sessions table, 24hr expiry, passed in every mutation/query.
- **UI**: Desktop tables + mobile card layouts. Indigo accent color. Gray-50/50 table headers.
- **Reports**: CSS-only bar charts (no chart library). Client-side CSV export via Blob.

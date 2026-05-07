# Smart Bookmark App

A modern bookmark manager built with Next.js, Supabase, and Tailwind CSS. Features Google OAuth authentication, real-time data synchronization, category-based organization, and row-level security.

## System Architecture

### Overview

The application follows a serverless architecture using Next.js with the App Router pattern. Supabase serves as the Backend-as-a-Service (BaaS), handling authentication, PostgreSQL database operations, and real-time event subscriptions. There is no custom backend server; all data operations flow through Supabase's client libraries and APIs.

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Landing    │  │  Dashboard  │  │  Auth Callback      │  │
│  │  Page       │  │  Page       │  │  Route Handler      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│         │                │                    │              │
│         └────────────────┴────────────────────┘              │
│                          │                                  │
│              ┌───────────┴───────────┐                      │
│              │   Supabase Client     │                      │
│              │   (Browser + Server)  │                      │
│              └───────────┬───────────┘                      │
└──────────────────────────│──────────────────────────────────┘
                           │
                    ┌──────┴──────┐
                    │   Supabase  │
                    │             │
                    │ ┌─────────┐ │
                    │ │  Auth   │ │  (Google OAuth, Session Management)
                    │ └─────────┘ │
                    │ ┌─────────┐ │
                    │ │PostgreSQL│ │  (Bookmarks Table, RLS Policies)
                    │ └─────────┘ │
                    │ ┌─────────┐ │
                    │ │ Realtime│ │  (WebSocket Subscriptions)
                    │ └─────────┘ │
                    └─────────────┘
```

### Frontend Architecture

The frontend is built with Next.js 15 using the App Router and React Server Components (RSC) where possible.

**Pages & Routes:**

| Route | Type | Purpose |
|-------|------|---------|
| `/` | Server Component | Landing page with Google OAuth login CTA |
| `/dashboard` | Server Component (with Client child) | Authenticated dashboard displaying bookmarks |
| `/auth/callback` | Route Handler | Exchanges OAuth authorization code for a Supabase session |

**Key Components:**

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `LoginButton` | `components/auth/login-button.tsx` | Initiates Google OAuth flow via Supabase Auth |
| `LogoutButton` | `components/auth/logout-button.tsx` | Signs out the user and redirects to home |
| `UserProfile` | `components/auth/user-profile.tsx` | Displays user avatar, name, and email with fallback initials |
| `BookmarkForm` | `components/bookmarks/bookmark-form.tsx` | Form for adding new bookmarks with URL validation, auto-title generation, and category selection |
| `BookmarkList` | `components/bookmarks/bookmark-list.tsx` | Renders category filters and the bookmark grid; groups bookmarks by category |
| `BookmarkCard` | `components/bookmarks/bookmark-card.tsx` | Individual bookmark tile with external link, category badge, date, and delete confirmation dialog |
| `EmptyState` | `components/bookmarks/empty-state.tsx` | Visual placeholder when no bookmarks exist |
| `Dialog` | `components/ui/dialog.tsx` | Reusable modal component with backdrop, escape key handling, and focus trapping |
| `Skeleton` | `components/ui/skeleton.tsx` | Loading placeholder shimmer for bookmark cards |

**State Management:**

The dashboard uses React `useState` for local state. No global state library (Redux, Zustand, etc.) is needed because:
- The server fetches initial bookmarks during SSR.
- Real-time updates from Supabase Realtime keep the client state in sync.
- Auth state is managed entirely by Supabase cookies and middleware.

### Backend / API Architecture

There is no standalone backend API server. Supabase provides all backend capabilities:

**Authentication (Supabase Auth):**
- Provider: Google OAuth 2.0
- Flow: User clicks "Sign in with Google" -> Supabase redirects to Google -> Google redirects to `/auth/callback` -> Route handler exchanges the code for a session cookie -> User is redirected to `/dashboard`.
- Session tokens are stored in HTTP-only cookies managed by `@supabase/ssr`.

**Database (Supabase PostgreSQL):**
- Single table: `bookmarks`
- Columns: `id` (UUID PK), `user_id` (FK to `auth.users`), `url` (TEXT), `title` (TEXT), `category` (TEXT, nullable), `created_at` (TIMESTAMPTZ), `updated_at` (TIMESTAMPTZ)
- Indexes: `idx_bookmarks_user_id`, `idx_bookmarks_category`
- Trigger: `update_bookmarks_updated_at` automatically updates `updated_at` on row modification.

**Row Level Security (RLS):**

| Operation | Policy Condition | Effect |
|-----------|-----------------|--------|
| SELECT | `auth.uid() = user_id` | Users read only their own bookmarks |
| INSERT | `auth.uid() = user_id` | Users create bookmarks only for themselves |
| UPDATE | `auth.uid() = user_id` | Users modify only their own bookmarks |
| DELETE | `auth.uid() = user_id` | Users delete only their own bookmarks |

These policies are enforced at the database level, guaranteeing data isolation regardless of client behavior.

**Real-time (Supabase Realtime):**
- The client subscribes to `postgres_changes` on the `bookmarks` table.
- Filter: `user_id=eq.${currentUserId}` ensures the client receives events only for its own data.
- Events handled: `INSERT` (add to UI), `DELETE` (remove from UI), `UPDATE` (replace in UI).
- The subscription is scoped to the dashboard component lifecycle and cleaned up on unmount.

### Data Flow

**Adding a Bookmark:**
1. User fills the `BookmarkForm` and submits.
2. `DashboardClient.handleAddBookmark` calls `supabase.from("bookmarks").insert(...)`.
3. Supabase validates the JWT, applies the INSERT RLS policy, and inserts the row.
4. Supabase Realtime broadcasts the `INSERT` event to the user's active subscriptions.
5. The `DashboardClient` useEffect listener receives the event and appends the new bookmark to local state.

**Deleting a Bookmark:**
1. User clicks the delete icon on a `BookmarkCard`.
2. A confirmation dialog is shown.
3. On confirm, `DashboardClient.handleDeleteBookmark` performs an optimistic UI update (removes the bookmark immediately).
4. The client calls `supabase.from("bookmarks").delete().eq("id", id)`.
5. If the server call fails, the client refetches the full bookmark list to restore correct state.
6. Realtime broadcasts the `DELETE` event; other open tabs remove the bookmark from their state.

**Authentication Flow:**
1. Unauthenticated user visits `/`; middleware allows access.
2. User clicks login; `supabase.auth.signInWithOAuth({ provider: "google" })` redirects to Google.
3. Google authenticates and redirects to `/auth/callback?code=...`.
4. The route handler calls `supabase.auth.exchangeCodeForSession(code)`.
5. Supabase sets session cookies; user is redirected to `/dashboard`.
6. On subsequent requests, Next.js middleware reads the session cookie and redirects authenticated users from `/` to `/dashboard`, and unauthenticated users from `/dashboard` to `/`.

## Tech Stack

| Layer | Technology | Version | Role |
|-------|-----------|---------|------|
| Framework | Next.js | 15 | App Router, React Server Components, Route Handlers |
| Language | TypeScript | 5 | Type safety across the entire codebase |
| UI Library | React | 19 | Component model and hooks |
| Styling | Tailwind CSS | 3.4 | Utility-first CSS |
| Icons | Lucide React | 0.468 | Consistent iconography |
| BaaS | Supabase | 2.x | Auth, PostgreSQL database, Realtime subscriptions |
| SSR Auth | @supabase/ssr | 0.5 | Cookie-based session management for Next.js |

## File Structure

```
.
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts          # OAuth code exchange handler
│   ├── dashboard/
│   │   ├── page.tsx              # Server component: auth check + initial data fetch
│   │   └── dashboard-client.tsx  # Client component: real-time sync + UI
│   ├── globals.css               # Tailwind directives + base styles
│   ├── layout.tsx                # Root layout with metadata
│   └── page.tsx                  # Landing page
├── components/
│   ├── auth/
│   │   ├── login-button.tsx
│   │   ├── logout-button.tsx
│   │   └── user-profile.tsx
│   ├── bookmarks/
│   │   ├── bookmark-card.tsx
│   │   ├── bookmark-form.tsx
│   │   ├── bookmark-list.tsx
│   │   └── empty-state.tsx
│   └── ui/
│       ├── dialog.tsx
│       └── skeleton.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client
│   │   ├── server.ts             # Server Supabase client
│   │   └── middleware.ts         # Session refresh + route guards
│   ├── types.ts                  # TypeScript interfaces
│   └── utils.ts                  # Tailwind class merging utility
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── .env.local.example
├── middleware.ts                 # Next.js middleware entrypoint
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Environment Variables

| Variable | Source | Description |
|----------|--------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard > Settings > API | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard > Settings > API | Public anon key for client-side operations |

Copy `.env.local.example` to `.env.local` and populate the values.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the SQL Editor and run the contents of `supabase/migrations/001_initial_schema.sql`.
3. Go to **Authentication > Providers > Google** and enable Google OAuth.
4. Add your Google Client ID and Secret.
5. Go to **Authentication > URL Configuration** and add your redirect URLs (e.g., `http://localhost:3000/auth/callback` for development).
6. Go to **Database > Tables > bookmarks > Realtime** and enable realtime for the table.

### 3. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project settings.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for Production

```bash
npm run build
```

## Security Model

- **Authentication**: All requests carry a Supabase JWT stored in HTTP-only cookies. The token is automatically refreshed by middleware.
- **Authorization**: Database-level RLS policies enforce that users can only access their own bookmarks. This is the single source of truth for authorization.
- **Input Validation**: URLs are validated and normalized (prepended with `https://` if missing) before submission.
- **Optimistic Updates with Rollback**: The UI updates immediately on delete, but if the server rejects the operation, the client refetches the authoritative state from the database.

## License

MIT License

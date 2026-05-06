# Smart Bookmark App

A modern bookmark manager with Google OAuth, real-time sync, and category organization. Built with Next.js, Supabase, and Tailwind CSS.

![Smart Bookmark App](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-3B82F6?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-38B2AC?style=flat-square&logo=tailwind-css)

## Live Demo

[View Live App](https://your-vercel-url.vercel.app)

## Features

- **Google OAuth Login** - Seamless authentication with Google accounts
- **Add Bookmarks** - Save URLs with auto-generated titles and optional categories
- **Private Bookmarks** - Row-level security ensures users only see their own data
- **Real-Time Sync** - Bookmarks update instantly across all open tabs using Supabase Realtime
- **Delete Bookmarks** - Confirmation step prevents accidental deletion
- **Category Organization** - Bonus feature: organize bookmarks by category with filtering
- **Polished UI** - Clean, responsive design with loading states and empty states

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Authentication**: Supabase Auth (Google OAuth)
- **Database**: Supabase PostgreSQL
- **Real-time**: Supabase Realtime subscriptions
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- A Supabase account
- A Google Cloud project with OAuth credentials

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-bookmark-app.git
cd smart-bookmark-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [Supabase](https://supabase.com)
2. Go to the SQL Editor and run the migration in `supabase/migrations/001_initial_schema.sql`
3. Enable Google OAuth:
   - Go to Authentication > Providers > Google
   - Enable the provider
   - Add your Google Client ID and Secret

### 4. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema & RLS Policies

### Table Structure

```sql
CREATE TABLE bookmarks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Row Level Security (RLS) Policies

The app enforces privacy at the database level using these RLS policies:

1. **SELECT Policy**: `auth.uid() = user_id`
   - Users can only view bookmarks where they are the owner
   
2. **INSERT Policy**: `auth.uid() = user_id`
   - Users can only create bookmarks for themselves
   
3. **UPDATE Policy**: `auth.uid() = user_id`
   - Users can only modify their own bookmarks
   
4. **DELETE Policy**: `auth.uid() = user_id`
   - Users can only delete their own bookmarks

These policies ensure complete data isolation - even if someone bypasses the frontend, the database will reject unauthorized access.

### Real-Time Implementation

The app uses Supabase Realtime to sync bookmarks across tabs instantly:

```typescript
const channel = supabase
  .channel("bookmarks_changes")
  .on(
    "postgres_changes",
    {
      event: "*", // Listen to INSERT, UPDATE, DELETE
      schema: "public",
      table: "bookmarks",
      filter: `user_id=eq.${user.id}`, // Only listen to current user's data
    },
    (payload) => {
      // Handle INSERT: Add new bookmark to state
      // Handle DELETE: Remove bookmark from state
      // Handle UPDATE: Update bookmark in state
    }
  )
  .subscribe();
```

**Subscription Cleanup**: The subscription is properly cleaned up when the component unmounts:
```typescript
return () => {
  supabase.removeChannel(channel);
};
```

## Bonus Feature: Category Organization

I chose to add **Category Organization** as the bonus feature because:

1. **Real Problem**: Users accumulate many bookmarks, making them hard to find without organization
2. **Natural UX**: Categories are intuitive - users already think in terms of "work", "personal", "recipes", etc.
3. **Simple but Powerful**: It's a small addition that significantly improves the product's usefulness
4. **Quick Filtering**: Users can click category filters to instantly see relevant bookmarks

The implementation includes:
- Auto-suggestion of existing categories when adding bookmarks
- One-click filtering by category
- Visual category badges on each bookmark
- "Uncategorized" grouping for bookmarks without a category

## Challenges & Solutions

### Challenge 1: Real-time Subscription Management
**Problem**: Needed to handle subscription cleanup and avoid memory leaks
**Solution**: Implemented proper useEffect cleanup with `supabase.removeChannel()` and used a subscription status flag to show sync state in the UI

### Challenge 2: URL Validation
**Problem**: Users might enter URLs without protocols or invalid formats
**Solution**: Added automatic URL normalization (adding https:// if missing) and validation before submission

### Challenge 3: Delete Confirmation UX
**Problem**: Deleting bookmarks requires confirmation but modals feel heavy
**Solution**: Implemented a progressive delete pattern - first click highlights the button in red, second click confirms deletion. This is fast but prevents accidents.

## Future Improvements

If I had more time, I would add:

1. **Search/Filter**: Full-text search across bookmark titles and URLs
2. **Drag & Drop**: Reorder bookmarks or move between categories
3. **Import/Export**: Import from browser bookmarks, export as HTML/JSON
4. **Archive Feature**: Soft-delete with an archive folder instead of permanent deletion
5. **Favicon Fetching**: Display website favicons for visual recognition

## Project Structure

```
.
├── app/
│   ├── auth/callback/     # OAuth callback handler
│   ├── dashboard/
│   │   ├── page.tsx       # Server component with auth check
│   │   └── dashboard-client.tsx  # Client component with realtime
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx           # Landing page
├── components/
│   ├── auth/
│   │   ├── login-button.tsx
│   │   ├── logout-button.tsx
│   │   └── user-profile.tsx
│   └── bookmarks/
│       ├── bookmark-card.tsx
│       ├── bookmark-form.tsx
│       ├── bookmark-list.tsx
│       └── empty-state.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts      # Browser client
│   │   ├── server.ts      # Server client
│   │   └── middleware.ts  # Auth middleware
│   └── types.ts
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
└── README.md
```

## Deployment

The app is configured for static export and deployment on Vercel:

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

## License

MIT License - feel free to use this project as a reference or starting point for your own applications.

---

Built with care for the Fullstack Engineer take-home assessment.

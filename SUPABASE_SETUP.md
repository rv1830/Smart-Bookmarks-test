# Supabase Setup Guide - Step by Step

## Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Click "Start your project" or Sign In
3. Click "New Project"
4. Select your organization
5. Fill in:
   - **Project name**: `smart-bookmark-app` PAd5R1vloIuSFVdP
   - **Database Password**: Generate strong password (save it!)
   - **Region**: Choose closest to your users (e.g., Mumbai for India)
6. Click "Create new project"
7. Wait 2-3 minutes for project to be ready

## Step 2: Get Your API Keys

1. In your Supabase dashboard, click "Project Settings" (gear icon)
2. Go to "API" in the left sidebar
3. Copy these values:
   - **Project URL**: `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Paste them in your `.env.local` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

## Step 3: Run Database Migration

1. In Supabase dashboard, click "SQL Editor" in left sidebar
2. Click "New query"
3. Copy and paste the ENTIRE content from `supabase/migrations/001_initial_schema.sql`
4. Click "Run" button
5. Verify it says "Success" with no errors

## Step 4: Enable Google OAuth (Authentication)

### Part A: Get Google OAuth Credentials

1. Go to https://console.cloud.google.com
2. Create new project or select existing
3. Go to "APIs & Services" > "Credentials"
4. Click "+ CREATE CREDENTIALS" > "OAuth client ID"
5. If first time, configure consent screen:
   - Click "Configure Consent Screen"
   - Select "External"
   - Fill app name: "Smart Bookmark App"
   - Add support email
   - Developer contact: your email
   - Click "Save and Continue" through all steps
   - Click "Back to Dashboard"
6. Now create credentials:
   - Click "+ CREATE CREDENTIALS" > "OAuth client ID"
   - Application type: "Web application"
   - Name: "Smart Bookmark App"
   - **Authorized JavaScript origins**: Add these:
     - `http://localhost:3000` (for development)
     - `https://your-app.vercel.app` (your production URL)
   - **Authorized redirect URIs**: Add these:
     - `http://localhost:3000/auth/callback`
     - `https://your-app.vercel.app/auth/callback`
   - Click "CREATE"
7. Copy the **Client ID** and **Client Secret**

### Part B: Configure in Supabase

1. In Supabase dashboard, go to "Authentication" > "Providers"
2. Find "Google" in the list, click it
3. Toggle to "Enabled"
4. Paste:
   - **Client ID** (from Google console)
   - **Client Secret** (from Google console)
5. Under "Authorized Redirect URI", copy the URL shown (it should be like `https://your-project-ref.supabase.co/auth/v1/callback`)
6. Click "Save"

### Part C: Add Redirect URL to Supabase Auth

1. Go to "Authentication" > "URL Configuration"
2. In "Redirect URLs", add:
   - `http://localhost:3000/auth/callback`
   - `https://your-app.vercel.app/auth/callback`
3. Click "Save"

## Step 5: Enable Realtime

1. Go to "Database" > "Replication"
2. Under "Realtime" toggle, make sure it's ON
3. Under "Source" make sure your tables are listed
4. Go to "Database" > "Tables"
5. Click on `bookmarks` table
6. Click "Realtime" tab
7. Toggle "Realtime" to ON
8. Click "Confirm"

## Step 6: Test Locally

```bash
# In your project folder
cd c:\Users\ravi1\Desktop\abret
npm install
npm run dev
```

1. Open http://localhost:3000
2. Click "Sign in with Google"
3. Complete Google login
4. You should be redirected to dashboard
5. Try adding a bookmark

## Troubleshooting

### "Invalid redirect URL" error
- Double-check URLs in Google Console match exactly
- Check URLs in Supabase Auth > URL Configuration

### "Table not found" error
- Run the SQL migration again in SQL Editor

### Realtime not working
- Check Realtime is enabled on the table
- Check your network tab for WebSocket connections

## Deployment Checklist

Before deploying to Vercel, make sure:

1. Add production URLs to Google OAuth:
   - `https://your-app.vercel.app`
   - `https://your-app.vercel.app/auth/callback`

2. Add production URLs to Supabase Auth > URL Configuration

3. Add environment variables to Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Done!

Your app should now work with Google OAuth and real-time sync.

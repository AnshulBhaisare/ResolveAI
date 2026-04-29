# ResolveAI — Supabase Setup Guide

## Step 1: Create a Supabase Account
1. Go to **[https://supabase.com](https://supabase.com)** and click **Start your project**
2. Sign in with **GitHub** (fastest)

## Step 2: Create a New Project
1. Click **New project**
2. Fill in:
   - **Name:** `resolveai`
   - **Database Password:** Choose a strong password (save it somewhere)
   - **Region:** Pick the closest to you (e.g., `South Asia (Mumbai)`)
3. Click **Create new project** → wait ~2 minutes for setup

## Step 3: Run the Database Schema
1. In the Supabase dashboard, click **SQL Editor** (left sidebar)
2. Click **New query**
3. Copy-paste the **entire contents** of `backend/schema.sql` into the editor
4. Click **Run** (Ctrl+Enter)
5. You should see ✅ success for all table creations

## Step 4: Get Your API Keys
1. Go to **Settings** → **API** (left sidebar)
2. Copy these two values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **`anon` public key** (the long JWT string under "Project API keys")

## Step 5: Update Your `.env` File
Open `backend/.env` and update it with your values:

```env
GEMINI_API_KEY=AIzaSyDbVuYr-Yhnh5Vti-EQe--A6KzrptXDoeU
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-key-here
JWT_SECRET=any-random-secret-string-here
```

## Step 6: Restart the Backend
After saving `.env`, restart the backend server. The app will be fully functional!

> [!IMPORTANT]
> Please do these steps and then let me know once your Supabase project is ready. I'll restart the backend and we can test the full signup → login → ticket creation flow!

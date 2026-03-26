# Sakura Sushi — Click & Collect Ordering System

A full-stack click-and-collect ordering app for a sushi restaurant. Customers browse the menu, add items to a cart, and submit orders for pickup. Staff manage orders in real-time through a protected admin dashboard.

**Tech stack:** Next.js 16 · TypeScript · Supabase (PostgreSQL + Realtime + Auth) · Tailwind CSS

---

## Features

- **Customer page** (`/`) — browse menu by category, cart management, order form, confirmation screen
- **Admin dashboard** (`/admin`) — real-time order management with status workflow, filtering, and sound notifications
- **Auth** — Supabase email/password auth protecting the admin area
- **Realtime** — new orders appear instantly via Supabase Realtime subscriptions

---

## Local Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd sushi-order
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Once provisioned, navigate to **Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role / secret key** → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Set environment variables

```bash
cp .env.local.example .env.local
# Fill in the three values from the step above
```

### 4. Run database migrations

In the Supabase dashboard, open **SQL Editor** and run (in order):

```
supabase/migrations/001_initial_schema.sql
```

Then seed the menu:

```
supabase/seed.sql
```

Alternatively, if you have the [Supabase CLI](https://supabase.com/docs/guides/cli) installed and linked:

```bash
supabase db push
supabase db seed
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the customer page and [http://localhost:3000/admin](http://localhost:3000/admin) for the admin dashboard.

---

## Create the First Admin User

1. In your Supabase project, go to **Authentication → Users**.
2. Click **Invite user** (or **Add user** → **Create new user**).
3. Enter the admin email and a strong password.
4. Use those credentials to sign in at `/admin/login`.

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. In the **Environment Variables** section, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Click **Deploy**.

> The `SUPABASE_SERVICE_ROLE_KEY` is only used in server-side API routes — it is never exposed to the browser.

---

## Project Structure

```
app/
  page.tsx                  # Customer ordering page (server component)
  layout.tsx
  api/
    menu/route.ts           # GET menu items
    orders/route.ts         # POST new order
    admin/
      orders/route.ts       # GET all orders (admin)
      orders/[id]/route.ts  # PATCH order status (admin)
  admin/
    page.tsx                # Admin dashboard (server component)
    layout.tsx
    login/page.tsx          # Login form

components/
  ordering-page.tsx         # Client-side ordering shell
  menu-item-card.tsx
  cart-drawer.tsx
  order-form.tsx
  order-confirmation.tsx
  admin/
    admin-dashboard.tsx     # Realtime dashboard shell
    order-card.tsx
  ui/                       # shadcn-style base components

lib/
  types.ts                  # Shared TypeScript types
  utils.ts
  supabase/
    client.ts               # Browser Supabase client
    server.ts               # Server Supabase client + service role client

supabase/
  migrations/
    001_initial_schema.sql  # Tables, RLS, Realtime
  seed.sql                  # Sample menu data

middleware.ts               # Auth guard for /admin routes
```

---

## Order Status Flow

```
pending → confirmed → in_preparation → ready_for_pickup → completed
                                                         ↘ cancelled (from any state)
```

---

## RLS Policy Summary

| Table        | Anon read | Anon insert | Authenticated read | Admin (service role) |
|---|---|---|---|---|
| `menu_items` | ✅        | ❌          | ✅                 | ✅ full access       |
| `orders`     | ❌        | ✅          | ❌                 | ✅ full access       |
| `order_items`| ❌        | ✅          | ❌                 | ✅ full access       |

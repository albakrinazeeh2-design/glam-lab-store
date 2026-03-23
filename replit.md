# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Project: Glam Lab - Arabic Shoe Store

A full-stack Arabic RTL e-commerce shoe store with a customer-facing storefront and an admin panel.

### Features
- RTL Arabic UI throughout
- Hero slider with promotional banners
- Product catalog with category filtering, search, sale/new badges
- Product detail page with size/color picker
- Shopping cart (session-based, persisted in DB)
- Wishlist (stored in localStorage)
- Checkout with customer info form (order to DB)
- Admin panel at `/admin` with password protection

### Admin Panel
- **URL**: `/admin/login`
- **Default password**: `admin123`
- Dashboard with stats (total orders, pending, products, revenue)
- Product management (CRUD with image URL, sizes, colors, categories)
- Order management (view orders, update status)
- Category management (CRUD)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── glam-lab/           # Glam Lab shoe store (React + Vite)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed.ts         # Seed database with sample shoe data
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

- `categories` - Shoe categories (women, men, sports, kids)
- `products` - Product catalog with sizes, colors, images, prices
- `cart_items` - Session-based cart items
- `orders` - Customer orders with items and status

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/scripts run seed` — seed initial shoe data
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client from OpenAPI spec

## Important Notes

- `lib/api-zod/src/index.ts` only exports from `./generated/api` (not `./generated/types`) to avoid duplicate export conflicts
- Admin password is `admin123` by default, can be changed via `ADMIN_PASSWORD` env var
- Cart uses session IDs stored in localStorage key `glamlab_session`
- Wishlist stored in localStorage key `glamlab_wishlist`
- Admin token stored in localStorage key `glamlab_admin_token`

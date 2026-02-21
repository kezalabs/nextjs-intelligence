---
name: setup-db
description: Set up a database with an ORM (Prisma or Drizzle) in a Next.js App Router project. Includes connection pooling, schema configuration, example model, migration generation, and server-only database utility.
---

# Setup Database Command

When the user invokes `/setup-db`, follow these steps to integrate a database with an ORM into their Next.js project.

## Step 1: Gather Requirements

Ask the user:
1. **Which ORM?** -- Prisma or Drizzle
2. **Which database?** -- PostgreSQL, MySQL, SQLite
3. **Hosting provider?** -- Vercel Postgres, Neon, Supabase, PlanetScale, local, or other

## Option A: Prisma

### Step A1: Install Dependencies

```bash
npm install prisma @prisma/client
npm install -D prisma
npx prisma init
```

### Step A2: Configure Database Connection

Update `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql" // or "mysql", "sqlite"
  url      = env("DATABASE_URL")
  // For Neon/serverless PostgreSQL:
  // directUrl = env("DIRECT_DATABASE_URL")
}
```

Add to `.env`:

```env
# PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"

# For Neon serverless (connection pooling)
# DATABASE_URL="postgresql://user:password@ep-xyz.us-east-2.aws.neon.tech/mydb?sslmode=require"
# DIRECT_DATABASE_URL="postgresql://user:password@ep-xyz.us-east-2.aws.neon.tech/mydb?sslmode=require"

# SQLite (for development)
# DATABASE_URL="file:./dev.db"
```

### Step A3: Create Example Model

Add to `prisma/schema.prisma`:

```prisma
model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  image     String?
  role      Role     @default(USER)
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        String   @id @default(cuid())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  authorId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([authorId])
}

enum Role {
  USER
  ADMIN
}
```

### Step A4: Create Database Utility (Server-Only)

Create `lib/db.ts`:

```tsx
import { PrismaClient } from '@prisma/client'

// Prevent multiple instances during development hot reload
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
}
```

**Important**: Add a `server-only` import to prevent accidental client-side usage:

```bash
npm install server-only
```

Update `lib/db.ts` to add at the very top:

```tsx
import 'server-only'
import { PrismaClient } from '@prisma/client'
// ... rest of the file
```

### Step A5: Generate Migration and Client

```bash
# Create and apply migration
npx prisma migrate dev --name init

# Generate Prisma Client (also runs automatically after migrate)
npx prisma generate
```

### Step A6: Usage in Server Components

```tsx
// app/users/page.tsx
import { db } from '@/lib/db'

export default async function UsersPage() {
  const users = await db.user.findMany({
    include: { posts: { where: { published: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name} ({user.posts.length} posts)</li>
      ))}
    </ul>
  )
}
```

### Step A7: Usage in Server Actions

```tsx
'use server'

import { db } from '@/lib/db'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const CreatePostSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().optional(),
})

export async function createPost(input: z.infer<typeof CreatePostSchema>) {
  const validated = CreatePostSchema.parse(input)

  const post = await db.post.create({
    data: {
      ...validated,
      authorId: 'current-user-id', // Replace with actual auth
    },
  })

  revalidatePath('/posts')
  return post
}
```

## Option B: Drizzle

### Step B1: Install Dependencies

```bash
# Core
npm install drizzle-orm

# Database driver (pick one)
npm install @neondatabase/serverless  # Neon
# npm install postgres               # node-postgres
# npm install @libsql/client          # SQLite/Turso
# npm install mysql2                  # MySQL

# Dev tools
npm install -D drizzle-kit
```

### Step B2: Create Drizzle Configuration

Create `drizzle.config.ts` at the project root:

```tsx
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql', // or 'mysql', 'sqlite'
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

### Step B3: Create Schema

Create `lib/db/schema.ts`:

```tsx
import {
  pgTable,
  text,
  varchar,
  boolean,
  timestamp,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'

// Enums
export const roleEnum = pgEnum('role', ['user', 'admin'])

// Tables
export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  image: text('image'),
  role: roleEnum('role').default('user').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const posts = pgTable('posts', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content'),
  published: boolean('published').default(false).notNull(),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('posts_author_id_idx').on(table.authorId),
])

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
}))

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
}))

// Type inference helpers
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Post = typeof posts.$inferSelect
export type NewPost = typeof posts.$inferInsert
```

### Step B4: Create Database Connection

Create `lib/db/index.ts`:

```tsx
import 'server-only'
import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import * as schema from './schema'

const sql = neon(process.env.DATABASE_URL!)

export const db = drizzle(sql, { schema })
```

For connection pooling (if using node-postgres):

```tsx
import 'server-only'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as unknown as {
  pool: Pool | undefined
}

const pool = globalForDb.pool ?? new Pool({
  connectionString: process.env.DATABASE_URL!,
  max: 10,
})

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool
}

export const db = drizzle(pool, { schema })
```

### Step B5: Generate and Run Migration

Add scripts to workflow:

```bash
# Generate migration from schema changes
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate

# Open Drizzle Studio (database browser)
npx drizzle-kit studio
```

### Step B6: Usage in Server Components

```tsx
// app/users/page.tsx
import { db } from '@/lib/db'
import { users, posts } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export default async function UsersPage() {
  const allUsers = await db.query.users.findMany({
    with: {
      posts: {
        where: eq(posts.published, true),
      },
    },
    orderBy: [desc(users.createdAt)],
  })

  return (
    <ul>
      {allUsers.map((user) => (
        <li key={user.id}>{user.name} ({user.posts.length} posts)</li>
      ))}
    </ul>
  )
}
```

### Step B7: Usage in Server Actions

```tsx
'use server'

import { db } from '@/lib/db'
import { posts } from '@/lib/db/schema'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const CreatePostSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().optional(),
})

export async function createPost(input: z.infer<typeof CreatePostSchema>) {
  const validated = CreatePostSchema.parse(input)

  const [post] = await db.insert(posts).values({
    ...validated,
    authorId: 'current-user-id', // Replace with actual auth
  }).returning()

  revalidatePath('/posts')
  return post
}
```

## Step 2 (both options): Verify

After setup, remind the user to:
1. Add `DATABASE_URL` to `.env.local` and their deployment platform
2. Run the migration to create tables
3. Test a query in a server component to verify the connection works
4. Never import the `db` module in client components (the `server-only` package prevents this)
5. Add `.env.local` to `.gitignore` (should already be there by default)
6. For serverless deployments (Vercel), use a serverless-compatible database driver with connection pooling

---
name: Setup Database
description: Configure Prisma or Drizzle ORM with connection pooling, schema definition, migrations, and server-only data access in Next.js 15+
---

## When to use

Use this skill when setting up a database for a Next.js 15+ project. This covers both Prisma and Drizzle ORM with PostgreSQL, including connection pooling for serverless environments.

## Steps

### Option A: Prisma

1. **Install Prisma**:
   ```bash
   pnpm add prisma @prisma/client
   npx prisma init
   ```

2. **Configure the database URL** in `.env.local`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
   ```

3. **Define the schema** in `prisma/schema.prisma`:
   ```prisma
   generator client {
     provider = "prisma-client-js"
   }
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   model User {
     id    String @id @default(cuid())
     email String @unique
     name  String?
     posts Post[]
     createdAt DateTime @default(now())
     updatedAt DateTime @updatedAt
   }
   model Post {
     id        String  @id @default(cuid())
     title     String
     content   String?
     published Boolean @default(false)
     author    User    @relation(fields: [authorId], references: [id])
     authorId  String
     @@index([authorId])
   }
   ```

4. **Create the singleton client** at `lib/db.ts`:
   ```tsx
   import 'server-only'
   import { PrismaClient } from '@prisma/client'
   const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }
   export const prisma = globalForPrisma.prisma ?? new PrismaClient()
   if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
   ```

5. **Run the first migration**:
   ```bash
   npx prisma migrate dev --name init
   ```

### Option B: Drizzle

1. **Install Drizzle**:
   ```bash
   pnpm add drizzle-orm @neondatabase/serverless
   pnpm add -D drizzle-kit
   ```

2. **Define the schema** in `lib/schema.ts`:
   ```tsx
   import { pgTable, text, timestamp, boolean, index } from 'drizzle-orm/pg-core'
   export const users = pgTable('users', {
     id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
     email: text('email').notNull().unique(),
     name: text('name'),
   })
   export const posts = pgTable('posts', {
     id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
     title: text('title').notNull(),
     authorId: text('author_id').notNull().references(() => users.id),
   }, (t) => ({ authorIdx: index('author_idx').on(t.authorId) }))
   ```

3. **Create the client** at `lib/db.ts`:
   ```tsx
   import 'server-only'
   import { drizzle } from 'drizzle-orm/neon-http'
   import { neon } from '@neondatabase/serverless'
   import * as schema from './schema'
   const sql = neon(process.env.DATABASE_URL!)
   export const db = drizzle(sql, { schema })
   ```

4. **Configure drizzle-kit** in `drizzle.config.ts`:
   ```tsx
   import { defineConfig } from 'drizzle-kit'
   export default defineConfig({
     schema: './src/lib/schema.ts',
     out: './drizzle',
     dialect: 'postgresql',
     dbCredentials: { url: process.env.DATABASE_URL! },
   })
   ```

5. **Generate and run migration**:
   ```bash
   npx drizzle-kit generate
   npx drizzle-kit migrate
   ```

### For Both Options

6. **Create data access functions** in `lib/data/`:
   ```tsx
   // lib/data/posts.ts
   import { prisma } from '@/lib/db'
   import { cache } from 'react'
   export const getPosts = cache(async () => {
     return prisma.post.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' } })
   })
   ```

7. **Add `server-only`** import to `lib/db.ts` to prevent accidental client-side imports.

8. **Test** by querying data in a server component and verifying results render.

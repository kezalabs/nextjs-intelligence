---
name: Migrate Pages to App Router
description: Step-by-step migration from Next.js Pages Router to App Router, covering routing, data fetching, layouts, and API routes
---

## When to use

Use this skill when you have an existing Next.js project using the Pages Router (`pages/` directory) and want to migrate to the App Router (`app/` directory). This is an incremental migration -- both routers can coexist during the transition.

## Steps

1. **Upgrade to Next.js 15+** (if not already):
   ```bash
   pnpm add next@latest react@latest react-dom@latest
   ```
   Run the codemod for automatic migrations:
   ```bash
   npx @next/codemod@latest upgrade latest
   ```

2. **Create the `app/` directory** alongside `pages/`. Both can coexist:
   ```
   src/
     app/        # New App Router pages (add incrementally)
     pages/      # Existing Pages Router pages (migrate from here)
   ```

3. **Migrate the root layout** first. Convert `pages/_app.tsx` and `pages/_document.tsx`:

   **Before** (`pages/_app.tsx` + `pages/_document.tsx`):
   ```tsx
   // These two files handle global layout in Pages Router
   ```

   **After** (`app/layout.tsx`):
   ```tsx
   import type { Metadata } from 'next'
   import { Providers } from './providers'
   import '@/styles/globals.css'

   export const metadata: Metadata = { title: { template: '%s | App', default: 'App' } }

   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en">
         <body>
           <Providers>{children}</Providers>
         </body>
       </html>
     )
   }
   ```

4. **Migrate data fetching** for each page:

   | Pages Router | App Router |
   |-------------|-----------|
   | `getServerSideProps` | Fetch directly in async server component |
   | `getStaticProps` | Fetch in server component + `export const revalidate = N` |
   | `getStaticPaths` | `generateStaticParams` |
   | `getInitialProps` | Fetch in server component |

   **Before**:
   ```tsx
   export async function getServerSideProps() {
     const data = await fetchData()
     return { props: { data } }
   }
   export default function Page({ data }) { return <div>{data.title}</div> }
   ```

   **After**:
   ```tsx
   export default async function Page() {
     const data = await fetchData()
     return <div>{data.title}</div>
   }
   ```

5. **Migrate API routes** from `pages/api/` to `app/api/`:

   **Before** (`pages/api/posts.ts`):
   ```tsx
   export default function handler(req, res) {
     if (req.method === 'GET') { res.json(data) }
   }
   ```

   **After** (`app/api/posts/route.ts`):
   ```tsx
   import { NextResponse } from 'next/server'
   export async function GET() { return NextResponse.json(data) }
   ```

6. **Replace `next/router` with `next/navigation`**:
   - `useRouter()` from `next/navigation` (not `next/router`)
   - `router.push()` still works but `router.query` is gone -- use `useSearchParams()`
   - `usePathname()` replaces `router.pathname`
   - `useParams()` replaces `router.query` for dynamic segments

7. **Migrate one page at a time**. Move the page from `pages/` to `app/`, update imports, test, then move to the next page. Delete the `pages/` version once the `app/` version works.

8. **Remove `pages/_app.tsx` and `pages/_document.tsx`** once all pages are migrated and the root layout is in place.

9. **Test thoroughly** after each page migration. Check that:
   - Data fetching works correctly
   - Client-side navigation works
   - SEO metadata is preserved
   - Loading and error states are present

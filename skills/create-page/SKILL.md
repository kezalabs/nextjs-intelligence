---
name: Create Page
description: Scaffold a new Next.js 15+ App Router page with page.tsx, loading.tsx, error.tsx, and generateMetadata
---

## When to use

Use this skill when you need to create a new page in a Next.js 15+ App Router project. This scaffolds all the necessary files for a production-ready route segment: the page component, a loading skeleton, an error boundary, and SEO metadata.

## Steps

1. **Determine the route path.** Identify where the page lives in the `app/` directory. For example:
   - `/about` -> `app/about/page.tsx`
   - `/blog/[slug]` -> `app/blog/[slug]/page.tsx`
   - `/dashboard/settings` -> `app/(dashboard)/dashboard/settings/page.tsx`

2. **Create `page.tsx`** as an async Server Component:
   ```tsx
   import type { Metadata } from 'next'

   type PageProps = {
     params: Promise<{ /* dynamic segments if any */ }>
     searchParams: Promise<{ [key: string]: string | string[] | undefined }>
   }

   export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
     return {
       title: 'Page Title',
       description: 'Page description for SEO',
     }
   }

   export default async function PageName({ params, searchParams }: PageProps) {
     // Await params if dynamic: const { slug } = await params
     return (
       <main>
         <h1>Page Title</h1>
       </main>
     )
   }
   ```

3. **Create `loading.tsx`** with a skeleton that matches the page layout:
   ```tsx
   export default function Loading() {
     return (
       <main>
         <div className="animate-pulse space-y-4">
           <div className="h-8 bg-muted rounded w-1/3" />
           <div className="h-4 bg-muted rounded w-2/3" />
         </div>
       </main>
     )
   }
   ```

4. **Create `error.tsx`** as a Client Component:
   ```tsx
   'use client'

   export default function Error({
     error,
     reset,
   }: {
     error: Error & { digest?: string }
     reset: () => void
   }) {
     return (
       <div className="flex flex-col items-center gap-4 py-16">
         <h2 className="text-xl font-semibold">Something went wrong</h2>
         <button onClick={() => reset()} className="px-4 py-2 bg-primary text-white rounded">
           Try again
         </button>
       </div>
     )
   }
   ```

5. **If the route is dynamic**, add `generateStaticParams` for known paths:
   ```tsx
   export async function generateStaticParams() {
     const items = await fetchAllItems()
     return items.map((item) => ({ slug: item.slug }))
   }
   ```

6. **Verify the page** by navigating to the route in the browser. Check that:
   - The page renders correctly
   - The loading state shows during initial load
   - The error boundary catches thrown errors
   - Metadata appears in the page `<head>`

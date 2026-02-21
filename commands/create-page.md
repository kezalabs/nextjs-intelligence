---
name: create-page
description: Scaffold a new Next.js App Router page with page.tsx, loading.tsx, error.tsx, and optional layout.tsx. Includes generateMetadata, proper TypeScript typing for Next.js 15+ Promise params, and skeleton UI.
---

# Create Page Command

When the user invokes `/create-page`, follow these steps to scaffold a complete App Router page.

## Step 1: Gather Requirements

Ask the user:
1. **Route path** -- e.g., `/dashboard/settings`, `/blog/[slug]`, `/products/[...categories]`
2. **Does this page need its own layout?** (navigation sidebar, sub-header, etc.)
3. **Is this a dynamic route?** (if the path contains `[param]`)
4. **Does this page need to be static or dynamic?** (static with `generateStaticParams` or dynamic server-rendered)

## Step 2: Create `page.tsx`

Create the file at `app/<route>/page.tsx`.

### For a static page (no dynamic params):

```tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page Title',
  description: 'Page description for SEO.',
}

export default function PageName() {
  return (
    <main>
      <h1>Page Title</h1>
      {/* Page content */}
    </main>
  )
}
```

### For a dynamic page (with params):

In Next.js 15+, `params` and `searchParams` are Promises. Always use `await`:

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const item = await getItem(slug)

  if (!item) return { title: 'Not Found' }

  return {
    title: item.title,
    description: item.description,
    openGraph: {
      title: item.title,
      description: item.description,
      type: 'article',
    },
  }
}

export default async function ItemPage({ params }: PageProps) {
  const { slug } = await params
  const item = await getItem(slug)

  if (!item) notFound()

  return (
    <main>
      <h1>{item.title}</h1>
      {/* Page content */}
    </main>
  )
}
```

### For a static dynamic page (with `generateStaticParams`):

```tsx
export async function generateStaticParams() {
  const items = await getAllItems()
  return items.map((item) => ({
    slug: item.slug,
  }))
}
```

## Step 3: Create `loading.tsx`

Create `app/<route>/loading.tsx` with a skeleton UI that matches the page layout:

```tsx
export default function Loading() {
  return (
    <main>
      {/* Skeleton that mirrors the page structure */}
      <div className="animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded mb-4" />
        <div className="space-y-3">
          <div className="h-4 w-full bg-gray-200 rounded" />
          <div className="h-4 w-5/6 bg-gray-200 rounded" />
          <div className="h-4 w-4/6 bg-gray-200 rounded" />
        </div>
      </div>
    </main>
  )
}
```

Design the skeleton to match the actual page layout as closely as possible to minimize Cumulative Layout Shift (CLS). If the page has a specific structure (cards, tables, images), mirror that structure in the skeleton.

## Step 4: Create `error.tsx`

Create `app/<route>/error.tsx` with an error boundary:

```tsx
'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <main className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <h2 className="text-2xl font-bold">Something went wrong</h2>
      <p className="text-gray-600">
        We encountered an error loading this page. Please try again.
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
      >
        Try again
      </button>
    </main>
  )
}
```

Important: `error.tsx` MUST be a client component (`'use client'`).

## Step 5: Create `layout.tsx` (Optional)

Only create if the user confirmed the page needs its own layout. Common reasons: sidebar navigation, page-specific header, shared context provider.

```tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    template: '%s | Section Name',
    default: 'Section Name',
  },
}

export default function SectionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex">
      <aside className="w-64 border-r">
        <nav>
          {/* Section navigation */}
        </nav>
      </aside>
      <div className="flex-1 p-6">
        {children}
      </div>
    </div>
  )
}
```

## Step 6: Verify

After creating all files, list what was created and remind the user to:
1. Update any navigation components to link to the new route
2. Add the route to the sitemap if one exists (`app/sitemap.ts`)
3. Test the loading and error states

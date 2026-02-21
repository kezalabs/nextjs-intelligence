---
name: generate-metadata
description: Generate comprehensive SEO metadata for a Next.js App Router page including static metadata, generateMetadata function, Open Graph tags, Twitter cards, JSON-LD structured data, and sitemap integration.
---

# Generate Metadata Command

When the user invokes `/generate-metadata`, follow these steps to add comprehensive SEO metadata to a page.

## Step 1: Gather Requirements

Ask the user:
1. **Page path** -- Which page needs metadata? (e.g., `/blog/[slug]`, `/products/[id]`)
2. **Content description** -- What is the page about? What content does it display?
3. **Is this a static or dynamic page?** -- Static pages use `export const metadata`, dynamic pages use `generateMetadata`
4. **Any structured data needed?** -- Article, Product, FAQ, Organization, BreadcrumbList, etc.

## Step 2: Generate Static Metadata (for pages without dynamic content)

For pages where the metadata is known at build time:

```tsx
// app/about/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about our company, mission, and the team behind our products. Founded in 2024, we build tools for modern web development.',
  keywords: ['about', 'company', 'team', 'mission'],

  // Open Graph
  openGraph: {
    title: 'About Us | Company Name',
    description: 'Learn about our company, mission, and the team behind our products.',
    url: 'https://example.com/about',
    siteName: 'Company Name',
    images: [
      {
        url: 'https://example.com/og/about.png',
        width: 1200,
        height: 630,
        alt: 'About Company Name',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },

  // Twitter Card
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | Company Name',
    description: 'Learn about our company, mission, and the team behind our products.',
    images: ['https://example.com/og/about.png'],
    creator: '@companyhandle',
  },

  // Additional
  alternates: {
    canonical: 'https://example.com/about',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function AboutPage() {
  return <main>{/* Page content */}</main>
}
```

## Step 3: Generate Dynamic Metadata (for pages with dynamic content)

For pages where metadata depends on fetched data (blog posts, products, user profiles):

```tsx
// app/blog/[slug]/page.tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    return {
      title: 'Post Not Found',
    }
  }

  const ogImage = post.coverImage ?? `https://example.com/api/og?title=${encodeURIComponent(post.title)}`

  return {
    title: post.title,
    description: post.excerpt || post.content.slice(0, 160),
    authors: [{ name: post.author.name }],
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,

    openGraph: {
      title: post.title,
      description: post.excerpt || post.content.slice(0, 160),
      url: `https://example.com/blog/${slug}`,
      siteName: 'Company Name',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      locale: 'en_US',
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      tags: post.tags,
    },

    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt || post.content.slice(0, 160),
      images: [ogImage],
      creator: post.author.twitterHandle ?? '@companyhandle',
    },

    alternates: {
      canonical: `https://example.com/blog/${slug}`,
    },
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) notFound()

  return <main>{/* Post content */}</main>
}
```

## Step 4: Set Up Root Layout Metadata Template

Ensure the root layout has a title template and default metadata:

```tsx
// app/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'),
  title: {
    default: 'Company Name',
    template: '%s | Company Name', // Child pages: "About | Company Name"
  },
  description: 'Default site description for SEO.',
  openGraph: {
    title: {
      default: 'Company Name',
      template: '%s | Company Name',
    },
    description: 'Default site description.',
    siteName: 'Company Name',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@companyhandle',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-site-verification-code',
    // yandex: 'yandex-verification-code',
  },
}
```

## Step 5: Add JSON-LD Structured Data (if appropriate)

Add structured data using a `<script>` tag with `type="application/ld+json"`:

### For an Article/Blog Post:

```tsx
export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      url: `https://example.com/authors/${post.author.slug}`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Company Name',
      logo: {
        '@type': 'ImageObject',
        url: 'https://example.com/logo.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://example.com/blog/${slug}`,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main>{/* Post content */}</main>
    </>
  )
}
```

### For a Product:

```tsx
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  description: product.description,
  image: product.images,
  offers: {
    '@type': 'Offer',
    price: product.price,
    priceCurrency: 'USD',
    availability: product.inStock
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    url: `https://example.com/products/${product.slug}`,
  },
  aggregateRating: product.rating ? {
    '@type': 'AggregateRating',
    ratingValue: product.rating.average,
    reviewCount: product.rating.count,
  } : undefined,
}
```

### For a FAQ Page:

```tsx
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
}
```

### For Breadcrumbs:

```tsx
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://example.com' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://example.com/blog' },
    { '@type': 'ListItem', position: 3, name: post.title },
  ],
}
```

## Step 6: Add to Sitemap

If the project has a sitemap file, add the new page:

```tsx
// app/sitemap.ts
import type { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: 'https://example.com', lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: 'https://example.com/about', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
  ]

  // Dynamic pages (e.g., blog posts)
  const posts = await getAllPosts()
  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `https://example.com/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  return [...staticPages, ...postPages]
}
```

If no sitemap exists, create one with the above template.

## Step 7: Verify

Remind the user to:
1. Test with the Rich Results Test: https://search.google.com/test/rich-results
2. Validate Open Graph tags: https://www.opengraph.xyz/
3. Test Twitter cards: https://cards-dev.twitter.com/validator
4. Check metadata in browser DevTools (Elements tab, look in `<head>`)
5. Ensure `metadataBase` is set in root layout for proper URL resolution

---
name: add-metadata
description: Add comprehensive SEO metadata, Open Graph tags, Twitter cards, structured data, and file-based metadata to Next.js 15+ pages
---

## When to use

Use this skill when you need to add or improve SEO metadata on a Next.js 15+ page. This covers static metadata, dynamic metadata with `generateMetadata`, Open Graph images, Twitter cards, structured data (JSON-LD), and file-based metadata like robots.txt and sitemap.xml.

## Steps

1. **Set up the title template** in the root layout:
   ```tsx
   // app/layout.tsx
   import type { Metadata } from 'next'

   export const metadata: Metadata = {
     title: {
       template: '%s | My App',
       default: 'My App - Tagline describing what the app does',
     },
     description: 'A comprehensive description of your application (150-160 characters).',
     metadataBase: new URL('https://myapp.com'),
   }
   ```

2. **Add static metadata** to pages with known content:
   ```tsx
   // app/about/page.tsx
   export const metadata: Metadata = {
     title: 'About',
     description: 'Learn about our team, mission, and values.',
     openGraph: {
       title: 'About Us',
       description: 'Learn about our team, mission, and values.',
       images: [{ url: '/og/about.png', width: 1200, height: 630, alt: 'About page' }],
     },
     twitter: {
       card: 'summary_large_image',
       title: 'About Us',
       description: 'Learn about our team, mission, and values.',
       images: ['/og/about.png'],
     },
   }
   ```

3. **Add dynamic metadata** for pages with variable content:
   ```tsx
   // app/blog/[slug]/page.tsx
   import type { Metadata } from 'next'

   type Props = { params: Promise<{ slug: string }> }

   export async function generateMetadata({ params }: Props): Promise<Metadata> {
     const { slug } = await params
     const post = await getPost(slug)

     if (!post) return { title: 'Not Found' }

     return {
       title: post.title,
       description: post.excerpt,
       authors: [{ name: post.author.name }],
       openGraph: {
         title: post.title,
         description: post.excerpt,
         type: 'article',
         publishedTime: post.publishedAt.toISOString(),
         authors: [post.author.name],
         images: [{ url: post.coverImage, width: 1200, height: 630, alt: post.title }],
       },
       twitter: { card: 'summary_large_image', title: post.title, images: [post.coverImage] },
     }
   }
   ```

4. **Add structured data (JSON-LD)** for rich search results:
   ```tsx
   // app/blog/[slug]/page.tsx
   export default async function BlogPost({ params }: Props) {
     const { slug } = await params
     const post = await getPost(slug)

     const jsonLd = {
       '@context': 'https://schema.org',
       '@type': 'BlogPosting',
       headline: post.title,
       description: post.excerpt,
       image: post.coverImage,
       datePublished: post.publishedAt.toISOString(),
       author: { '@type': 'Person', name: post.author.name },
     }

     return (
       <>
         <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
         <article>{/* page content */}</article>
       </>
     )
   }
   ```

5. **Create `robots.ts`** for search engine directives:
   ```tsx
   // app/robots.ts
   import type { MetadataRoute } from 'next'
   export default function robots(): MetadataRoute.Robots {
     return {
       rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
       sitemap: 'https://myapp.com/sitemap.xml',
     }
   }
   ```

6. **Create `sitemap.ts`** for dynamic sitemap generation:
   ```tsx
   // app/sitemap.ts
   import type { MetadataRoute } from 'next'
   export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
     const posts = await getAllPosts()
     return [
       { url: 'https://myapp.com', lastModified: new Date(), priority: 1 },
       ...posts.map(post => ({
         url: `https://myapp.com/blog/${post.slug}`,
         lastModified: post.updatedAt,
         priority: 0.8,
       })),
     ]
   }
   ```

7. **Add file-based metadata**:
   - Place `favicon.ico` in `app/`
   - Place `opengraph-image.png` (1200x630) in `app/` for the default OG image
   - Place `apple-icon.png` (180x180) in `app/`

8. **Validate metadata** by:
   - Viewing page source and checking `<meta>` tags
   - Testing with https://www.opengraph.xyz/ for Open Graph preview
   - Testing with Twitter Card Validator
   - Running Lighthouse SEO audit
   - Checking Google Rich Results Test for structured data

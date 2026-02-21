---
name: optimize-performance
description: Audit and improve Next.js 15+ app performance with bundle analysis, image optimization, code splitting, caching, and Core Web Vitals
---

## When to use

Use this skill when your Next.js 15+ application has performance issues, slow page loads, poor Core Web Vitals scores, or a large JavaScript bundle. This guides you through a systematic performance audit and optimization.

## Steps

1. **Run Lighthouse audit** to establish a baseline:
   - Open Chrome DevTools > Lighthouse tab
   - Run audit for Performance, Accessibility, SEO
   - Note the scores for LCP, FID/INP, CLS
   - Target: 90+ on all metrics

2. **Analyze the JavaScript bundle**:
   ```bash
   pnpm add -D @next/bundle-analyzer
   ```
   Add to `next.config.ts`:
   ```tsx
   import withBundleAnalyzer from '@next/bundle-analyzer'
   const config = withBundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })({ /* config */ })
   ```
   Run `ANALYZE=true pnpm build` and inspect the treemap for large dependencies.

3. **Optimize images**:
   - Replace all `<img>` tags with `next/image`
   - Add `priority` to the LCP image (hero/banner)
   - Add `sizes` prop to all fill images
   - Use `placeholder="blur"` for imported images
   - Configure `remotePatterns` for external image domains

4. **Reduce client-side JavaScript**:
   - Audit `'use client'` directives -- move them as low in the tree as possible
   - Use `dynamic(() => import('./HeavyComponent'), { ssr: false })` for heavy client-only components
   - Replace large libraries: moment.js -> date-fns, lodash -> native methods
   - Check for unnecessary client-side state -- can it be a server component instead?

5. **Implement proper caching**:
   - Add `next: { revalidate: N }` to fetch calls for appropriate TTLs
   - Use cache tags for granular on-demand revalidation
   - Use `generateStaticParams` for known dynamic routes
   - Add `React.cache()` for deduplicated data access

6. **Add streaming and Suspense**:
   - Wrap slow data-fetching components in `<Suspense>` with skeleton fallbacks
   - Add `loading.tsx` to route segments
   - Use `Promise.all()` for parallel data fetches

7. **Optimize fonts**:
   ```tsx
   import { Inter } from 'next/font/google'
   const inter = Inter({ subsets: ['latin'], display: 'swap' })
   ```
   This eliminates render-blocking font requests.

8. **Optimize third-party scripts**:
   ```tsx
   import Script from 'next/script'
   <Script src="https://analytics.example.com" strategy="lazyOnload" />
   ```

9. **Check for layout shifts (CLS)**:
   - All images have explicit dimensions or `fill` with aspect ratio containers
   - Fonts use `display: 'swap'` or `display: 'optional'`
   - Dynamic content has reserved space (skeletons)

10. **Re-run Lighthouse** and compare against your baseline. Repeat until all metrics are 90+.

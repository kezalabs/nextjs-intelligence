---
name: add-authentication
description: Integrate NextAuth.js v5 or Clerk into a Next.js 15+ project with middleware protection, session access, and login/logout flows
---

## When to use

Use this skill when you need to add user authentication to a Next.js 15+ App Router project. This covers setup, middleware-based route protection, session access in both server and client components, and sign-in/sign-out flows.

## Steps

### Option A: NextAuth.js v5 (Auth.js)

1. **Install dependencies**:
   ```bash
   pnpm add next-auth@beta @auth/prisma-adapter
   ```

2. **Generate auth secret**:
   ```bash
   npx auth secret
   # Add to .env.local: AUTH_SECRET=generated-secret
   ```

3. **Create auth config** at `auth.ts` in the project root:
   ```tsx
   import NextAuth from 'next-auth'
   import GitHub from 'next-auth/providers/github'
   import { PrismaAdapter } from '@auth/prisma-adapter'
   import { prisma } from '@/lib/db'

   export const { handlers, auth, signIn, signOut } = NextAuth({
     adapter: PrismaAdapter(prisma),
     providers: [GitHub],
     pages: { signIn: '/login' },
     callbacks: {
       session({ session, user }) {
         session.user.id = user.id
         return session
       },
     },
   })
   ```

4. **Create the route handler**:
   ```tsx
   // app/api/auth/[...nextauth]/route.ts
   import { handlers } from '@/auth'
   export const { GET, POST } = handlers
   ```

5. **Add middleware** for route protection:
   ```tsx
   // middleware.ts
   export { auth as middleware } from '@/auth'
   export const config = {
     matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
   }
   ```

6. **Create session provider**:
   ```tsx
   // components/providers.tsx
   'use client'
   import { SessionProvider } from 'next-auth/react'
   export function Providers({ children }: { children: React.ReactNode }) {
     return <SessionProvider>{children}</SessionProvider>
   }
   ```

7. **Add environment variables** to `.env.local`:
   ```
   AUTH_SECRET=your-secret
   AUTH_GITHUB_ID=your-github-client-id
   AUTH_GITHUB_SECRET=your-github-client-secret
   ```

### Option B: Clerk

1. **Install**:
   ```bash
   pnpm add @clerk/nextjs
   ```

2. **Add environment variables** to `.env.local`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```

3. **Add middleware**:
   ```tsx
   import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
   const isProtected = createRouteMatcher(['/dashboard(.*)'])
   export default clerkMiddleware(async (auth, req) => {
     if (isProtected(req)) await auth.protect()
   })
   ```

4. **Wrap app in ClerkProvider** in the root layout.

### For Both Options

8. **Create login page** with sign-in buttons or forms.

9. **Access session in server components**:
   ```tsx
   // NextAuth: const session = await auth()
   // Clerk: const user = await currentUser()
   ```

10. **Protect server actions** by checking authentication at the start of every action.

11. **Test** by visiting protected routes while signed out (should redirect to login) and while signed in (should render the page).

---
name: add-auth
description: Add authentication to a Next.js App Router project using either NextAuth.js v5 (Auth.js) or Clerk. Includes provider setup, middleware configuration, sign-in/sign-out components, and session access patterns.
---

# Add Authentication Command

When the user invokes `/add-auth`, follow these steps to integrate authentication into their Next.js project.

## Step 1: Choose Provider

Ask the user which authentication provider they want:

1. **NextAuth.js v5 (Auth.js)** -- Open source, self-hosted, supports many providers (GitHub, Google, credentials, etc.)
2. **Clerk** -- Managed service with pre-built UI components, user management dashboard

## Option A: NextAuth.js v5 (Auth.js)

### Step A1: Install Dependencies

```bash
npm install next-auth@beta
```

### Step A2: Create Auth Configuration

Create `lib/auth.ts` (or `auth.ts` at the project root):

```tsx
import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import { z } from 'zod'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    // Optional: Credentials provider for email/password
    // Credentials({
    //   credentials: {
    //     email: { label: 'Email', type: 'email' },
    //     password: { label: 'Password', type: 'password' },
    //   },
    //   async authorize(credentials) {
    //     const parsed = z.object({
    //       email: z.string().email(),
    //       password: z.string().min(8),
    //     }).safeParse(credentials)
    //
    //     if (!parsed.success) return null
    //
    //     const user = await getUserByEmail(parsed.data.email)
    //     if (!user) return null
    //
    //     const passwordMatch = await bcrypt.compare(parsed.data.password, user.hashedPassword)
    //     if (!passwordMatch) return null
    //
    //     return { id: user.id, name: user.name, email: user.email }
    //   },
    // }),
  ],
  pages: {
    signIn: '/login',       // Custom sign-in page (optional)
    // error: '/auth/error', // Custom error page (optional)
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isOnDashboard = nextUrl.pathname.startsWith('/dashboard')

      if (isOnDashboard) {
        if (isLoggedIn) return true
        return false // Redirect to login
      }

      return true
    },
  },
})
```

### Step A3: Create API Route Handler

Create `app/api/auth/[...nextauth]/route.ts`:

```tsx
import { handlers } from '@/lib/auth'

export const { GET, POST } = handlers
```

### Step A4: Set Up Middleware

Create or update `middleware.ts` at the project root:

```tsx
export { auth as middleware } from '@/lib/auth'

export const config = {
  // Match all routes except static files and API auth routes
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
```

For more granular control:

```tsx
import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isAuthPage = req.nextUrl.pathname.startsWith('/login') ||
                     req.nextUrl.pathname.startsWith('/register')

  // Redirect logged-in users away from auth pages
  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Protect dashboard routes
  if (req.nextUrl.pathname.startsWith('/dashboard') && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
}
```

### Step A5: Create Sign-In/Sign-Out Components

```tsx
// components/auth/sign-in-button.tsx
import { signIn } from '@/lib/auth'

export function SignInButton() {
  return (
    <form
      action={async () => {
        'use server'
        await signIn('github') // or 'google', or redirect to login page
      }}
    >
      <button type="submit" className="px-4 py-2 bg-black text-white rounded-md">
        Sign in with GitHub
      </button>
    </form>
  )
}

// components/auth/sign-out-button.tsx
import { signOut } from '@/lib/auth'

export function SignOutButton() {
  return (
    <form
      action={async () => {
        'use server'
        await signOut()
      }}
    >
      <button type="submit" className="px-4 py-2 border rounded-md">
        Sign out
      </button>
    </form>
  )
}

// components/auth/user-menu.tsx
import { auth } from '@/lib/auth'
import { SignInButton } from './sign-in-button'
import { SignOutButton } from './sign-out-button'

export async function UserMenu() {
  const session = await auth()

  if (!session?.user) {
    return <SignInButton />
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm">{session.user.name}</span>
      <SignOutButton />
    </div>
  )
}
```

### Step A6: Access Session in Server Components

```tsx
// In any server component
import { auth } from '@/lib/auth'

export default async function DashboardPage() {
  const session = await auth()

  // session.user.name, session.user.email, session.user.image
  return <h1>Welcome, {session?.user?.name}</h1>
}
```

### Step A7: Access Session in Client Components

```tsx
// components/providers.tsx
'use client'
import { SessionProvider } from 'next-auth/react'

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}

// In root layout:
// <Providers>{children}</Providers>

// In any client component:
'use client'
import { useSession } from 'next-auth/react'

export function ClientComponent() {
  const { data: session, status } = useSession()

  if (status === 'loading') return <p>Loading...</p>
  if (status === 'unauthenticated') return <p>Not signed in</p>

  return <p>Signed in as {session?.user?.name}</p>
}
```

### Step A8: Environment Variables

Add to `.env.local`:

```env
# Required: Generate with `npx auth secret`
AUTH_SECRET=your-generated-secret

# GitHub Provider
AUTH_GITHUB_ID=your-github-client-id
AUTH_GITHUB_SECRET=your-github-client-secret

# Google Provider
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
```

## Option B: Clerk

### Step B1: Install Dependencies

```bash
npm install @clerk/nextjs
```

### Step B2: Set Up Environment Variables

Add to `.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Step B3: Add ClerkProvider to Root Layout

```tsx
// app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
```

### Step B4: Set Up Middleware

```tsx
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
])

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
}
```

### Step B5: Create Auth Pages

```tsx
// app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <SignIn />
    </div>
  )
}

// app/sign-up/[[...sign-up]]/page.tsx
import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <SignUp />
    </div>
  )
}
```

### Step B6: Access User Data

```tsx
// In server components
import { currentUser, auth } from '@clerk/nextjs/server'

export default async function DashboardPage() {
  const user = await currentUser()
  return <h1>Welcome, {user?.firstName}</h1>
}

// In client components
'use client'
import { useUser } from '@clerk/nextjs'

export function Profile() {
  const { user, isLoaded } = useUser()
  if (!isLoaded) return <p>Loading...</p>
  return <p>{user?.fullName}</p>
}

// Pre-built components
import { UserButton } from '@clerk/nextjs'
<UserButton afterSignOutUrl="/" />
```

## Step 2 (both options): Verify

After setup, remind the user to:
1. Add the environment variables to their deployment platform (Vercel, etc.)
2. Test the sign-in and sign-out flows
3. Verify protected routes redirect to login when not authenticated
4. Check that the session is accessible in both server and client components
5. Never commit `.env.local` to version control

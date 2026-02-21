---
name: create-api-route
description: Scaffold a Next.js 15+ route handler with proper typing, error handling, input validation, and CORS support
---

## When to use

Use this skill when you need to create an API endpoint in Next.js 15+ for external consumers, webhooks, or non-form interactions. For mutations triggered by forms, prefer server actions instead.

## Steps

1. **Create the route file** at the appropriate path in `app/api/`:
   ```
   app/api/posts/route.ts           -> /api/posts
   app/api/posts/[id]/route.ts      -> /api/posts/:id
   app/api/webhooks/stripe/route.ts -> /api/webhooks/stripe
   ```

2. **Define the Zod validation schema** for request bodies:
   ```tsx
   import { z } from 'zod'

   const CreatePostSchema = z.object({
     title: z.string().min(1).max(200),
     content: z.string().min(1),
     published: z.boolean().optional().default(false),
   })
   ```

3. **Implement the route handler** with proper types and error handling:
   ```tsx
   import { NextRequest, NextResponse } from 'next/server'

   export async function GET(request: NextRequest) {
     try {
       const { searchParams } = request.nextUrl
       const page = parseInt(searchParams.get('page') || '1')
       const limit = parseInt(searchParams.get('limit') || '20')

       const data = await db.post.findMany({
         skip: (page - 1) * limit,
         take: limit,
         orderBy: { createdAt: 'desc' },
       })

       return NextResponse.json({ data, page, limit })
     } catch (error) {
       console.error('GET /api/posts error:', error)
       return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
     }
   }

   export async function POST(request: NextRequest) {
     try {
       const body = await request.json()
       const parsed = CreatePostSchema.safeParse(body)

       if (!parsed.success) {
         return NextResponse.json(
           { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
           { status: 400 }
         )
       }

       const post = await db.post.create({ data: parsed.data })
       return NextResponse.json(post, { status: 201 })
     } catch (error) {
       console.error('POST /api/posts error:', error)
       return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
     }
   }
   ```

4. **For dynamic routes**, type the params as a Promise:
   ```tsx
   type RouteContext = { params: Promise<{ id: string }> }

   export async function GET(request: NextRequest, { params }: RouteContext) {
     const { id } = await params
     // ...
   }
   ```

5. **Add authentication** if the endpoint is protected:
   ```tsx
   import { auth } from '@/auth'

   export async function POST(request: NextRequest) {
     const session = await auth()
     if (!session?.user) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
     }
     // ... proceed with authenticated user
   }
   ```

6. **Add CORS headers** if the API is consumed by external clients:
   ```tsx
   export async function OPTIONS() {
     return new NextResponse(null, {
       status: 204,
       headers: {
         'Access-Control-Allow-Origin': '*',
         'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
         'Access-Control-Allow-Headers': 'Content-Type, Authorization',
       },
     })
   }
   ```

7. **Test the route** with curl or your API client to verify all HTTP methods, validation, and error responses work correctly.

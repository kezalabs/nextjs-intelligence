---
name: create-api
description: Scaffold a new Next.js App Router API route handler with proper HTTP method exports, Zod input validation, error handling, TypeScript types, and consistent response format.
---

# Create API Route Command

When the user invokes `/create-api`, follow these steps to scaffold a complete API route handler.

## Step 1: Gather Requirements

Ask the user:
1. **Endpoint path** -- e.g., `/api/users`, `/api/posts/[id]`
2. **HTTP methods needed** -- GET, POST, PUT, PATCH, DELETE
3. **What data does it handle?** -- Brief description of the resource
4. **Does it need authentication?** -- Yes/No
5. **Is it a public API?** -- If yes, consider CORS headers

## Step 2: Create the Type Definitions

Create a types file or add types inline. Define the request/response shapes:

```tsx
// types/api.ts (or inline in the route file)

// Standard API response wrapper
export type ApiResponse<T> = {
  data: T
  meta?: {
    page?: number
    limit?: number
    total?: number
  }
}

export type ApiError = {
  error: {
    code: string
    message: string
    details?: Record<string, string[]>
  }
}
```

## Step 3: Create the Zod Schema

Define validation schemas for request body and query parameters:

```tsx
import { z } from 'zod'

// For POST/PUT request body
export const CreateResourceSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email address'),
  // Add fields based on user requirements
})

// For GET query parameters
export const ListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
})

// For PATCH request body (all fields optional)
export const UpdateResourceSchema = CreateResourceSchema.partial()

// Infer types from schemas
export type CreateResourceInput = z.infer<typeof CreateResourceSchema>
export type UpdateResourceInput = z.infer<typeof UpdateResourceSchema>
```

## Step 4: Create the Route Handler

Create `app/api/<path>/route.ts`:

```tsx
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// ─── Schemas ─────────────────────────────────────────────────────────

const CreateResourceSchema = z.object({
  name: z.string().min(1).max(255),
  // ... fields
})

const ListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

// ─── Helpers ─────────────────────────────────────────────────────────

function apiError(code: string, message: string, status: number, details?: unknown) {
  return NextResponse.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status }
  )
}

// ─── GET ─────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query params
    const rawParams = Object.fromEntries(request.nextUrl.searchParams)
    const result = ListQuerySchema.safeParse(rawParams)

    if (!result.success) {
      return apiError(
        'VALIDATION_ERROR',
        'Invalid query parameters',
        400,
        result.error.flatten().fieldErrors
      )
    }

    const { page, limit } = result.data

    // TODO: Replace with actual data fetching
    const items = await getItems({ page, limit })

    return NextResponse.json({
      data: items.records,
      meta: { page, limit, total: items.total },
    })
  } catch (error) {
    console.error('GET /api/resource failed:', error)
    return apiError('INTERNAL_ERROR', 'An unexpected error occurred', 500)
  }
}

// ─── POST ────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // Parse body
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiError('INVALID_JSON', 'Request body must be valid JSON', 400)
    }

    // Validate
    const result = CreateResourceSchema.safeParse(body)
    if (!result.success) {
      return apiError(
        'VALIDATION_ERROR',
        'Invalid request data',
        422,
        result.error.flatten().fieldErrors
      )
    }

    // TODO: Replace with actual creation logic
    const item = await createItem(result.data)

    return NextResponse.json({ data: item }, { status: 201 })
  } catch (error) {
    console.error('POST /api/resource failed:', error)
    return apiError('INTERNAL_ERROR', 'An unexpected error occurred', 500)
  }
}
```

### For dynamic routes with `[id]` param:

Create `app/api/<path>/[id]/route.ts`:

```tsx
import { NextRequest, NextResponse } from 'next/server'

type RouteContext = {
  params: Promise<{ id: string }>
}

// ─── GET (single item) ──────────────────────────────────────────────

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params

    const item = await getItem(id)
    if (!item) {
      return apiError('NOT_FOUND', 'Resource not found', 404)
    }

    return NextResponse.json({ data: item })
  } catch (error) {
    console.error(`GET /api/resource/${id} failed:`, error)
    return apiError('INTERNAL_ERROR', 'An unexpected error occurred', 500)
  }
}

// ─── PATCH (update) ─────────────────────────────────────────────────

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiError('INVALID_JSON', 'Request body must be valid JSON', 400)
    }

    const result = UpdateResourceSchema.safeParse(body)
    if (!result.success) {
      return apiError('VALIDATION_ERROR', 'Invalid request data', 422,
        result.error.flatten().fieldErrors)
    }

    const item = await updateItem(id, result.data)
    if (!item) {
      return apiError('NOT_FOUND', 'Resource not found', 404)
    }

    return NextResponse.json({ data: item })
  } catch (error) {
    console.error(`PATCH /api/resource/${id} failed:`, error)
    return apiError('INTERNAL_ERROR', 'An unexpected error occurred', 500)
  }
}

// ─── DELETE ─────────────────────────────────────────────────────────

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params

    const deleted = await deleteItem(id)
    if (!deleted) {
      return apiError('NOT_FOUND', 'Resource not found', 404)
    }

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error(`DELETE /api/resource/${id} failed:`, error)
    return apiError('INTERNAL_ERROR', 'An unexpected error occurred', 500)
  }
}
```

## Step 5: Add Authentication (if needed)

Wrap the handler logic with an auth check:

```tsx
import { auth } from '@/lib/auth'

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return apiError('UNAUTHORIZED', 'Authentication required', 401)
  }

  // ... rest of handler
}
```

## Step 6: Verify

After creating the route handler, remind the user to:
1. Replace TODO comments with actual data fetching/mutation logic
2. Test each HTTP method with curl or an API client
3. Add rate limiting for public endpoints
4. Add the endpoint to API documentation if one exists

Provide example curl commands for testing:

```bash
# List
curl http://localhost:3000/api/resource

# Create
curl -X POST http://localhost:3000/api/resource \
  -H "Content-Type: application/json" \
  -d '{"name": "Test"}'

# Get single
curl http://localhost:3000/api/resource/123

# Update
curl -X PATCH http://localhost:3000/api/resource/123 \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated"}'

# Delete
curl -X DELETE http://localhost:3000/api/resource/123
```

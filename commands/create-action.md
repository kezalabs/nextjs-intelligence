---
name: create-action
description: Create a new Next.js server action with 'use server' directive, Zod input validation, typed return values, error handling, and revalidation. Includes usage examples for both form-based and programmatic invocation.
---

# Create Server Action Command

When the user invokes `/create-action`, follow these steps to create a complete, production-ready server action.

## Step 1: Gather Requirements

Ask the user:
1. **What does this action do?** -- e.g., "create a blog post", "update user settings", "delete a comment"
2. **What inputs does it accept?** -- e.g., title, content, tags
3. **Will it be used with a form or called programmatically?** -- This affects the function signature
4. **What should happen after success?** -- Redirect, revalidate path, revalidate tag

## Step 2: Create the Action File

Create the file at `app/<feature>/actions.ts` (co-located with the page that uses it) or `lib/actions/<name>.ts` (for shared actions).

### Form-based server action (with `useActionState`):

```tsx
'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'

// ─── Schema ──────────────────────────────────────────────────────────

const CreatePostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be under 200 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  tags: z.string().transform((val) =>
    val.split(',').map((tag) => tag.trim()).filter(Boolean)
  ).pipe(z.array(z.string()).max(5, 'Maximum 5 tags')),
  published: z.coerce.boolean().default(false),
})

// ─── Types ───────────────────────────────────────────────────────────

export type CreatePostState = {
  success: boolean
  message: string
  errors?: {
    title?: string[]
    content?: string[]
    tags?: string[]
    published?: string[]
  }
}

// ─── Action ──────────────────────────────────────────────────────────

export async function createPost(
  prevState: CreatePostState,
  formData: FormData
): Promise<CreatePostState> {
  // 1. Extract and validate input
  const rawInput = {
    title: formData.get('title'),
    content: formData.get('content'),
    tags: formData.get('tags'),
    published: formData.get('published'),
  }

  const result = CreatePostSchema.safeParse(rawInput)

  if (!result.success) {
    return {
      success: false,
      message: 'Validation failed. Please check the form fields.',
      errors: result.error.flatten().fieldErrors,
    }
  }

  // 2. Perform the mutation
  try {
    await db.post.create({
      data: {
        title: result.data.title,
        content: result.data.content,
        tags: result.data.tags,
        published: result.data.published,
        // authorId: session.user.id (add auth check)
      },
    })
  } catch (error) {
    console.error('Failed to create post:', error)
    return {
      success: false,
      message: 'Failed to create post. Please try again.',
    }
  }

  // 3. Revalidate and return success
  revalidatePath('/posts')

  return {
    success: true,
    message: 'Post created successfully!',
  }
}
```

### Programmatic server action (called directly):

```tsx
'use server'

import { z } from 'zod'
import { revalidateTag } from 'next/cache'
import { auth } from '@/lib/auth'

// ─── Schema ──────────────────────────────────────────────────────────

const UpdateSettingsSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  notifications: z.boolean(),
})

// ─── Types ───────────────────────────────────────────────────────────

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string }

// ─── Action ──────────────────────────────────────────────────────────

export async function updateSettings(
  input: z.infer<typeof UpdateSettingsSchema>
): Promise<ActionResult> {
  // 1. Authenticate
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: 'You must be logged in.' }
  }

  // 2. Validate
  const result = UpdateSettingsSchema.safeParse(input)
  if (!result.success) {
    return { success: false, error: 'Invalid input data.' }
  }

  // 3. Mutate
  try {
    await db.user.update({
      where: { id: session.user.id },
      data: result.data,
    })
  } catch (error) {
    console.error('Failed to update settings:', error)
    return { success: false, error: 'Failed to save settings.' }
  }

  // 4. Revalidate
  revalidateTag(`user-${session.user.id}`)

  return { success: true, data: undefined }
}
```

## Step 3: Show Form Usage (for form-based actions)

Show how to use the action in a client component with `useActionState`:

```tsx
'use client'

import { useActionState } from 'react'
import { createPost, type CreatePostState } from './actions'

const initialState: CreatePostState = {
  success: false,
  message: '',
}

export function CreatePostForm() {
  const [state, formAction, isPending] = useActionState(createPost, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {/* Success message */}
      {state.success && (
        <div className="p-3 bg-green-50 text-green-800 rounded-md" role="status">
          {state.message}
        </div>
      )}

      {/* General error message */}
      {!state.success && state.message && (
        <div className="p-3 bg-red-50 text-red-800 rounded-md" role="alert">
          {state.message}
        </div>
      )}

      {/* Title field */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          className="mt-1 w-full rounded-md border px-3 py-2"
          aria-describedby={state.errors?.title ? 'title-error' : undefined}
        />
        {state.errors?.title && (
          <p id="title-error" className="mt-1 text-sm text-red-600">
            {state.errors.title[0]}
          </p>
        )}
      </div>

      {/* Content field */}
      <div>
        <label htmlFor="content" className="block text-sm font-medium">
          Content
        </label>
        <textarea
          id="content"
          name="content"
          rows={6}
          required
          className="mt-1 w-full rounded-md border px-3 py-2"
          aria-describedby={state.errors?.content ? 'content-error' : undefined}
        />
        {state.errors?.content && (
          <p id="content-error" className="mt-1 text-sm text-red-600">
            {state.errors.content[0]}
          </p>
        )}
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={isPending}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? 'Creating...' : 'Create Post'}
      </button>
    </form>
  )
}
```

## Step 4: Show Programmatic Usage (for direct-call actions)

```tsx
'use client'

import { useState, useTransition } from 'react'
import { updateSettings } from './actions'

export function SettingsForm({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const input = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      notifications: formData.get('notifications') === 'on',
    }

    startTransition(async () => {
      const result = await updateSettings(input)
      if (!result.success) {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="text-red-600">{error}</p>}
      {/* ... form fields ... */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save Settings'}
      </button>
    </form>
  )
}
```

## Step 5: Verify

Remind the user to:
1. Replace the database calls with their actual ORM/database code
2. Add proper authentication checks if not already included
3. Test the action with both valid and invalid inputs
4. Verify that `revalidatePath` or `revalidateTag` properly refreshes the cached data
5. Test with JavaScript disabled to verify progressive enhancement (for form-based actions)

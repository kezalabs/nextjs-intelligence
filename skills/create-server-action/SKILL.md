---
name: create-server-action
description: Create a Next.js 15+ server action with Zod validation, typed return values, error handling, and cache revalidation
---

## When to use

Use this skill when you need to create a server-side mutation triggered by a form submission or client-side event. Server actions replace API routes for form handling and provide progressive enhancement (forms work without JavaScript).

## Steps

1. **Create the action file** with `'use server'` at the top:
   ```tsx
   // actions/posts.ts
   'use server'

   import { z } from 'zod'
   import { revalidatePath, revalidateTag } from 'next/cache'
   import { redirect } from 'next/navigation'
   import { auth } from '@/auth'
   import { prisma } from '@/lib/db'
   ```

2. **Define the return type** for consistent error handling:
   ```tsx
   type ActionState = {
     success: boolean
     message: string
     errors?: Record<string, string[]>
   }
   ```

3. **Define the Zod schema** for input validation:
   ```tsx
   const CreatePostSchema = z.object({
     title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
     content: z.string().min(1, 'Content is required'),
   })
   ```

4. **Implement the action** with auth check, validation, mutation, and revalidation:
   ```tsx
   export async function createPost(
     prevState: ActionState | null,
     formData: FormData
   ): Promise<ActionState> {
     // 1. Authenticate
     const session = await auth()
     if (!session?.user?.id) {
       return { success: false, message: 'You must be signed in' }
     }

     // 2. Validate input
     const parsed = CreatePostSchema.safeParse({
       title: formData.get('title'),
       content: formData.get('content'),
     })

     if (!parsed.success) {
       return {
         success: false,
         message: 'Validation failed',
         errors: parsed.error.flatten().fieldErrors,
       }
     }

     // 3. Mutate data
     try {
       await prisma.post.create({
         data: {
           ...parsed.data,
           authorId: session.user.id,
         },
       })
     } catch (error) {
       return { success: false, message: 'Failed to create post. Please try again.' }
     }

     // 4. Revalidate and redirect
     revalidateTag('posts')
     redirect('/posts')
   }
   ```

5. **For non-form actions** (e.g., delete buttons), use `bind` for additional params:
   ```tsx
   export async function deletePost(postId: string): Promise<ActionState> {
     const session = await auth()
     if (!session?.user?.id) {
       return { success: false, message: 'Unauthorized' }
     }

     try {
       await prisma.post.delete({ where: { id: postId, authorId: session.user.id } })
     } catch {
       return { success: false, message: 'Failed to delete post' }
     }

     revalidateTag('posts')
     return { success: true, message: 'Post deleted' }
   }
   ```

6. **Use the action in a form** with `useActionState`:
   ```tsx
   'use client'
   import { useActionState } from 'react'
   import { createPost } from '@/actions/posts'

   export function CreatePostForm() {
     const [state, formAction, isPending] = useActionState(createPost, null)
     return (
       <form action={formAction}>
         <input name="title" />
         {state?.errors?.title && <p className="text-red-500">{state.errors.title[0]}</p>}
         <textarea name="content" />
         <button type="submit" disabled={isPending}>
           {isPending ? 'Creating...' : 'Create'}
         </button>
         {state?.message && !state.success && <p className="text-red-500">{state.message}</p>}
       </form>
     )
   }
   ```

7. **Test the action** by submitting the form and verifying:
   - Validation errors display correctly
   - Successful mutations revalidate the cache
   - Auth checks reject unauthenticated users
   - The form works with JavaScript disabled (progressive enhancement)

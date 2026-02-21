---
name: create-form
description: Build a Next.js 15+ form with server action, useActionState, progressive enhancement, validation feedback, and pending states
---

## When to use

Use this skill when building a form that submits data in a Next.js 15+ App Router project. This pattern provides progressive enhancement (works without JS), optimistic pending states, and server-side validation feedback.

## Steps

1. **Create the server action** (if not already created). See the create-server-action skill. The action should accept `(prevState, formData)` and return a typed state object:
   ```tsx
   // actions/contact.ts
   'use server'
   import { z } from 'zod'

   type FormState = {
     success: boolean
     message: string
     errors?: Record<string, string[]>
   }

   const ContactSchema = z.object({
     name: z.string().min(2, 'Name must be at least 2 characters'),
     email: z.string().email('Invalid email address'),
     message: z.string().min(10, 'Message must be at least 10 characters'),
   })

   export async function submitContact(prev: FormState | null, formData: FormData): Promise<FormState> {
     const parsed = ContactSchema.safeParse(Object.fromEntries(formData))
     if (!parsed.success) {
       return { success: false, message: 'Please fix the errors below', errors: parsed.error.flatten().fieldErrors }
     }
     await sendEmail(parsed.data)
     return { success: true, message: 'Message sent successfully!' }
   }
   ```

2. **Create the form component** as a Client Component with `useActionState`:
   ```tsx
   // components/forms/ContactForm.tsx
   'use client'

   import { useActionState } from 'react'
   import { submitContact } from '@/actions/contact'
   import { SubmitButton } from './SubmitButton'

   export function ContactForm() {
     const [state, formAction, isPending] = useActionState(submitContact, null)

     return (
       <form action={formAction} className="space-y-4">
         <div>
           <label htmlFor="name" className="block text-sm font-medium">Name</label>
           <input
             id="name"
             name="name"
             type="text"
             required
             className="mt-1 block w-full rounded-md border px-3 py-2"
             aria-describedby={state?.errors?.name ? 'name-error' : undefined}
           />
           {state?.errors?.name && (
             <p id="name-error" className="mt-1 text-sm text-red-500">{state.errors.name[0]}</p>
           )}
         </div>

         <div>
           <label htmlFor="email" className="block text-sm font-medium">Email</label>
           <input id="email" name="email" type="email" required className="mt-1 block w-full rounded-md border px-3 py-2" />
           {state?.errors?.email && <p className="mt-1 text-sm text-red-500">{state.errors.email[0]}</p>}
         </div>

         <div>
           <label htmlFor="message" className="block text-sm font-medium">Message</label>
           <textarea id="message" name="message" rows={4} required className="mt-1 block w-full rounded-md border px-3 py-2" />
           {state?.errors?.message && <p className="mt-1 text-sm text-red-500">{state.errors.message[0]}</p>}
         </div>

         <SubmitButton isPending={isPending} />

         {state?.message && (
           <p className={state.success ? 'text-green-600' : 'text-red-500'}>{state.message}</p>
         )}
       </form>
     )
   }
   ```

3. **Create a reusable SubmitButton** with pending state:
   ```tsx
   'use client'

   export function SubmitButton({ isPending, label = 'Submit' }: { isPending: boolean; label?: string }) {
     return (
       <button
         type="submit"
         disabled={isPending}
         className="w-full rounded-md bg-primary px-4 py-2 text-white disabled:opacity-50"
       >
         {isPending ? (
           <span className="flex items-center justify-center gap-2">
             <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
             Submitting...
           </span>
         ) : label}
       </button>
     )
   }
   ```

4. **Use the form in a Server Component page**:
   ```tsx
   // app/contact/page.tsx
   import { ContactForm } from '@/components/forms/ContactForm'

   export const metadata = { title: 'Contact Us' }

   export default function ContactPage() {
     return (
       <main className="mx-auto max-w-md py-16">
         <h1 className="text-2xl font-bold mb-8">Contact Us</h1>
         <ContactForm />
       </main>
     )
   }
   ```

5. **Ensure accessibility**:
   - All inputs have `<label>` elements with `htmlFor`
   - Error messages use `aria-describedby` linking to the input
   - The submit button shows a clear disabled/loading state
   - Required fields have the `required` attribute for native validation

6. **Test the form**:
   - Submit with valid data -- verify success message
   - Submit with invalid data -- verify field-level errors
   - Disable JavaScript -- verify the form still submits (progressive enhancement)
   - Verify pending state during submission

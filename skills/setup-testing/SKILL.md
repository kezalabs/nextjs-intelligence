---
name: setup-testing
description: Configure Vitest for unit/integration tests and Playwright for E2E tests in a Next.js 15+ App Router project
---

## When to use

Use this skill when setting up a testing infrastructure for a Next.js 15+ project from scratch. This configures Vitest with React Testing Library for component and unit tests, and Playwright for end-to-end browser tests.

## Steps

### Part 1: Vitest + React Testing Library

1. **Install dependencies**:
   ```bash
   pnpm add -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
   ```

2. **Create `vitest.config.ts`** at the project root:
   ```tsx
   import { defineConfig } from 'vitest/config'
   import react from '@vitejs/plugin-react'
   import path from 'path'

   export default defineConfig({
     plugins: [react()],
     test: {
       environment: 'jsdom',
       globals: true,
       setupFiles: ['./vitest.setup.ts'],
       include: ['src/**/*.test.{ts,tsx}'],
       coverage: {
         provider: 'v8',
         reporter: ['text', 'html', 'lcov'],
         exclude: ['node_modules/', '.next/', '**/*.config.*', 'src/**/*.d.ts'],
       },
     },
     resolve: {
       alias: { '@': path.resolve(__dirname, './src') },
     },
   })
   ```

3. **Create `vitest.setup.ts`**:
   ```tsx
   import '@testing-library/jest-dom/vitest'

   // Mock next/navigation
   vi.mock('next/navigation', () => ({
     useRouter: () => ({ push: vi.fn(), back: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
     usePathname: () => '/',
     useSearchParams: () => new URLSearchParams(),
     useParams: () => ({}),
     redirect: vi.fn(),
     notFound: vi.fn(),
   }))
   ```

4. **Add test scripts** to `package.json`:
   ```json
   {
     "scripts": {
       "test": "vitest",
       "test:run": "vitest run",
       "test:coverage": "vitest run --coverage"
     }
   }
   ```

5. **Write a sample test**:
   ```tsx
   // src/components/Button.test.tsx
   import { render, screen } from '@testing-library/react'
   import userEvent from '@testing-library/user-event'
   import { describe, it, expect, vi } from 'vitest'
   import { Button } from './Button'

   describe('Button', () => {
     it('renders children', () => {
       render(<Button>Click me</Button>)
       expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
     })

     it('calls onClick when clicked', async () => {
       const onClick = vi.fn()
       render(<Button onClick={onClick}>Click</Button>)
       await userEvent.click(screen.getByRole('button'))
       expect(onClick).toHaveBeenCalledOnce()
     })
   })
   ```

### Part 2: Playwright for E2E

6. **Install Playwright**:
   ```bash
   pnpm add -D @playwright/test
   npx playwright install
   ```

7. **Create `playwright.config.ts`**:
   ```tsx
   import { defineConfig, devices } from '@playwright/test'

   export default defineConfig({
     testDir: './e2e',
     fullyParallel: true,
     forbidOnly: !!process.env.CI,
     retries: process.env.CI ? 2 : 0,
     reporter: process.env.CI ? 'github' : 'html',
     use: { baseURL: 'http://localhost:3000', trace: 'on-first-retry' },
     projects: [
       { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
     ],
     webServer: {
       command: 'pnpm dev',
       url: 'http://localhost:3000',
       reuseExistingServer: !process.env.CI,
     },
   })
   ```

8. **Create a sample E2E test**:
   ```tsx
   // e2e/home.spec.ts
   import { test, expect } from '@playwright/test'

   test('home page loads', async ({ page }) => {
     await page.goto('/')
     await expect(page).toHaveTitle(/my app/i)
     await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
   })
   ```

9. **Add E2E scripts** to `package.json`:
   ```json
   {
     "scripts": {
       "test:e2e": "playwright test",
       "test:e2e:ui": "playwright test --ui"
     }
   }
   ```

10. **Run all tests** to verify the setup:
    ```bash
    pnpm test:run      # Unit tests
    pnpm test:e2e      # E2E tests
    ```

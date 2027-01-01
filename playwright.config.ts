import { defineConfig, devices } from '@playwright/test'

const appUrl = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:5173'
const supabaseUrl = process.env.E2E_SUPABASE_URL ?? 'http://127.0.0.1:54321'
const supabaseAnonKey = process.env.E2E_SUPABASE_ANON_KEY
  ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'
const browserChannel = process.env.E2E_BROWSER_CHANNEL

// Temporaneo: misura del costo della traccia (#336).
const TRACES: Record<string, 'on-first-retry' | 'retain-on-failure' | { mode: 'retain-on-failure'; screenshots: boolean; snapshots: boolean; sources: boolean }> = {
  today: 'on-first-retry',
  retain: 'retain-on-failure',
  noshots: { mode: 'retain-on-failure', screenshots: false, snapshots: true, sources: true },
  light: { mode: 'retain-on-failure', screenshots: false, snapshots: false, sources: true },
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: appUrl,
    // Tiene la traccia di ogni tentativo fallito, anche se poi il test passa (#336).
    trace: TRACES[process.env.E2E_TRACE ?? 'retain'],
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: appUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      VITE_SUPABASE_URL: supabaseUrl,
      VITE_SUPABASE_ANON_KEY: supabaseAnonKey,
      // Abilita l'UI di condivisione (menu inviti) per gli e2e che la esercitano.
      VITE_ENABLE_SHARED_LISTS: 'true',
    },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(browserChannel ? { channel: browserChannel } : {}),
      },
    },
  ],
})

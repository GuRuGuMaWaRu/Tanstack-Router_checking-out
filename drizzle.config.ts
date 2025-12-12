import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

config()

const databaseUrl = process.env.VITE_DATABASE_URL || process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL or VITE_DATABASE_URL environment variable is required')
}

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
})

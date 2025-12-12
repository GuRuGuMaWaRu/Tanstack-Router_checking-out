import { config } from 'dotenv'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'
import { sql } from 'drizzle-orm'

config()

async function initMigrations() {
  const pool = new Pool({
    connectionString: process.env.VITE_DATABASE_URL!,
  })

  const db = drizzle(pool)

  try {
    // Check if __drizzle_migrations table exists
    const result = await db.execute(sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = '__drizzle_migrations'
      );
    `)

    const tableExists = result.rows[0]?.exists

    if (!tableExists) {
      console.log('Creating __drizzle_migrations table...')
      // Create the migrations table with the structure drizzle-kit expects
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
          id SERIAL PRIMARY KEY,
          hash text NOT NULL,
          created_at bigint
        );
      `)
      console.log('✓ Migration table created')
    } else {
      console.log('✓ Migration table already exists')
    }

    // Check if the migration is already recorded
    // Use the hash from the migration tag
    const migrationTag = '0000_nasty_franklin_richards'
    const migrationCheck = await db.execute(sql`
      SELECT hash FROM "__drizzle_migrations" 
      WHERE hash = ${migrationTag};
    `)

    if (migrationCheck.rows.length === 0) {
      console.log('Marking existing migration as applied...')
      // Insert the migration record with the timestamp from journal
      await db.execute(sql`
        INSERT INTO "__drizzle_migrations" (hash, created_at)
        VALUES (${migrationTag}, ${1765524344098});
      `)
      console.log('✓ Migration marked as applied')
    } else {
      console.log('✓ Migration already marked as applied')
    }

    console.log('\n✅ Migration tracking initialized!')
    console.log('You can now use "pnpm db:migrate" for future migrations.')
  } catch (error) {
    console.error('Error initializing migrations:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

initMigrations()


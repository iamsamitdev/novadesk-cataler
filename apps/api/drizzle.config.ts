import { defineConfig } from 'drizzle-kit'

// โหลด .env ที่รากโปรเจกต์ถ้ามี (ใน CI ไม่มีไฟล์นี้ ให้ใช้ค่าจาก environment แทน)
try {
  process.loadEnvFile('../../.env')
} catch {
  // ไม่มีไฟล์ .env
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
})

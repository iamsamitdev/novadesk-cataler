import { defineConfig } from 'vitest/config'

try {
  process.loadEnvFile('../../.env')
} catch {
  // ใน CI ไม่มีไฟล์ .env ให้ใช้ TEST_DATABASE_URL จาก Environment
}

// ใช้ฐานข้อมูลแยกสำหรับทดสอบเสมอ: ชื่อฐานข้อมูลเดิมต่อท้ายด้วย _test
const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL?.replace(/\/([^/?]+)(\?.*)?$/, '/$1_test$2')
if (!testDatabaseUrl?.includes('_test')) {
  throw new Error('ต้องกำหนด TEST_DATABASE_URL ที่ชี้ไปยังฐานข้อมูลชื่อลงท้าย _test')
}
process.env.TEST_DATABASE_URL = testDatabaseUrl

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['./test/global-setup.ts'],
    env: { DATABASE_URL: testDatabaseUrl },
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts', 'src/db/seed.ts', 'src/db/migrate.ts'],
      thresholds: { lines: 80, functions: 80, branches: 70 },
    },
  },
})

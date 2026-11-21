# AGENTS.md - apps/api

- Entry point: `src/server.ts` เรียก `createApp()` จาก `src/app.ts` (แยกเพื่อให้ supertest ทดสอบได้)
- ฐานข้อมูล: Drizzle ORM, Schema อยู่ที่ `src/db/schema.ts`, Migration สร้างด้วย `npm run db:generate -w @novadesk/api`
- กฎธุรกิจของสถานะอยู่ที่ `src/domain/status.ts` เท่านั้น ห้ามเขียนเงื่อนไขสถานะซ้ำใน Router
- รัน Test เฉพาะ API: `npm test -w @novadesk/api`
# แผน: เพิ่ม GET /health/db ใน apps/api

## Context
`apps/api` มี endpoint `GET /health` ที่ตอบ `{status:'ok'}` เท่านั้น ซึ่งบอกแค่ว่า process ยังรันอยู่ ไม่ได้บอกว่าต่อ PostgreSQL ได้
จึงต้องมี `GET /health/db` เพื่อให้นักพัฒนา/ระบบ monitor ตรวจได้ว่า API เชื่อมต่อ DB (container `novadesk-db` จาก `compose.yaml`) ได้จริง
สถานะปัจจุบัน: มี dependency `pg`, `drizzle-orm`, `vitest`, `supertest` อยู่แล้ว แต่ยังไม่มีโค้ด DB และยังไม่มีไฟล์ test เลย

## ไฟล์ที่จะแก้/สร้าง (ทั้งหมดใน apps/api)
| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `src/db.ts` (ใหม่) | สร้าง `pg.Pool` จาก `process.env.DATABASE_URL` (สร้างแบบ lazy, ตั้ง `connectionTimeoutMillis` ~2s) และ export `checkDb()` ที่รัน `SELECT 1` คืน `true/false` (จับ error ทุกแบบ) |
| `src/app.ts` (ใหม่) | ย้ายการสร้าง express app มาไว้ที่ `createApp({ checkDb })` เพื่อให้ test ฉีด dependency ปลอมได้; เก็บ `GET /health` เดิม + เพิ่ม `GET /health/db` |
| `src/server.ts` | เหลือเฉพาะ import `createApp` + `checkDb` แล้ว `listen` (ไม่ให้ `listen` ทำงานตอน import ใน test) |
| `src/app.test.ts` (ใหม่) | test ด้วย vitest + supertest |

ไม่ต้องแก้ `package.json`, `tsconfig.json`, `.env.example` (`DATABASE_URL` มีอยู่แล้ว) และไม่ต้องเพิ่ม dependency

## พฤติกรรมของ endpoint
- DB ปกติ → `200 {"status":"ok","db":"up"}`
- DB ล่ม / `DATABASE_URL` ไม่ได้ตั้ง / timeout → `503 {"status":"error","db":"down"}`
- ไม่ส่งข้อความ error ดิบหรือ connection string กลับไปใน response (กัน leak); log รายละเอียดฝั่ง server ด้วย `console.error`
- ถ้าไม่ตั้ง `DATABASE_URL` ให้ตอบ down ทันที ไม่ปล่อยให้ `pg` ไปอ่านค่า `PG*` env อื่น

## วิธีทดสอบ
1. **Unit (อัตโนมัติ, ไม่ต้องมี DB)** — `src/app.test.ts` ฉีด `checkDb` ปลอม:
   - คืน `true` → ได้ 200 และ body `{status:'ok',db:'up'}`
   - คืน `false` / throw → ได้ 503 และ body `{status:'error',db:'down'}`
   - `GET /health` เดิมยังได้ 200

   รัน: `npm test -w @novadesk/api` (หรือ `npm test` ที่ root)
2. **Typecheck/Lint** — `npm run typecheck` และ `npm run lint` (prettier --check) ที่ root
3. **End-to-end กับ DB จริง (ทำเอง)**
   - `npm run db:up` (podman compose) รอ healthcheck ผ่าน
   - `npm run dev:api` แล้ว `curl -i http://localhost:4000/health/db` → ต้องได้ 200
   - `npm run db:down` แล้วยิงซ้ำ → ต้องได้ 503 ภายในไม่กี่วินาที (ไม่ค้าง)

## ข้อสังเกต/ความเสี่ยง
- ยังไม่มี `vitest.config` — ใช้ค่า default ได้ แต่ถ้า vitest หา test ไม่เจอให้เพิ่ม config เล็กน้อย
- `compose.yaml` ใช้ `podman compose` (ไม่ใช่ docker) ตาม script `db:up`

# แผนงาน: ระบบแจ้งเรื่อง (Service Request)

- **อ้างอิง:** [requirements](../requirements/service-request.md) · [ADR-0001](../decisions/ADR-0001-status-history.md)
- **วันที่:** 2026-11-21

## หลักการแตกงาน

1. **งานสัญญามาก่อน:** T01–T05 (ตอบ Open Questions, Mock Auth, State Machine, สเปก API, DESIGN.md) ต้องเสร็จและได้รับอนุมัติก่อนเริ่มงาน db/api/web ที่ขึ้นกับงานเหล่านั้น
2. **ไม่มีงานใดใหญ่เกิน M:** ถ้าระหว่างทำพบว่าใหญ่เกิน ให้แตกงานใหม่ก่อน ห้ามขยายขอบเขตเอง
3. **agent-ready** คือมีสัญญาและเกณฑ์ยอมรับชัด ตรวจผลด้วยคำสั่งได้ ให้ agent ทำได้เลยโดยมีคนรีวิว PR
   **human-led** คือต้องใช้การตัดสินใจทางธุรกิจ/UX หรือเป็นจุดที่ผิดแล้วเสียหายเงียบ ๆ คนต้องเป็นผู้นำ (agent ช่วยร่างได้)
4. งาน api ทดสอบด้วย in-memory repository ผ่าน `createApp(deps)` ตามแพทเทิร์นเดิม ส่วน pg repository ทดสอบกับ DB จริง (ADR-0001)
5. ขนาด: **S** ≈ ไม่เกินครึ่งวัน, **M** ≈ 1 วัน

## ตารางงาน

| ID | ชื่องาน | ประเภท | ขึ้นกับ | ผู้ทำ | เกณฑ์ยอมรับ | คำสั่งตรวจผล | ขนาด |
|---|---|---|---|---|---|---|---|
| T01 | ตอบ Open Questions ที่กระทบสัญญา (ข้อ 1–7, 11, 13, 14) | spec | – | human-led | บันทึกคำตอบลง `docs/requirements/service-request.md` ทุกข้อที่ระบุ ข้อที่เลื่อนไปทำทีหลัง (8, 9, 10, 12) ระบุว่า "ระยะถัดไป" พร้อมค่าตั้งต้นของระยะแรก | รีวิวเอกสารโดย PO และ tech lead (ไม่มีคำสั่งอัตโนมัติ) | S |
| T02 | สัญญา Mock Auth (Header, ข้อมูลผู้ใช้, รายชื่อผู้ใช้ทดสอบ) | spec | T01 | human-led | `docs/specs/mock-auth.md` ระบุชื่อ Header, รูปแบบค่า, การ map ไป `users`, รายชื่อผู้ใช้ทดสอบ (requester ≥ 2, agent ≥ 2), พฤติกรรม 401/403 และแนวทางย้ายไป SSO | `npx prettier --check docs/specs/mock-auth.md` + รีวิว | S |
| T03 | สเปก State Machine | spec | T01 | human-led | `docs/specs/state-machine.md` มีตารางการเปลี่ยนสถานะครบ 8 แถวตาม Status Flow, ระบุว่าการเปลี่ยนอื่นทั้งหมดผิด, กรณีที่บังคับหมายเหตุ, ประเภท event (`created`/`status_changed`/`assigned`) และกติกา 409 เมื่อสถานะไม่ตรง (ADR-0001) | `npx prettier --check docs/specs/state-machine.md` + รีวิว | S |
| T04 | สเปก API (OpenAPI 3.1) | spec | T02, T03 | human-led | `docs/api/openapi.yaml` ครอบคลุม `POST /requests`, `GET /requests`, `GET /requests/:id`, `GET /requests/:id/events`, `POST /requests/:id/assign`, `POST /requests/:id/transitions`, ข้อจำกัดฟิลด์ตามตารางข้อมูลคำขอ, รูปแบบ error กลาง (field errors สำหรับ 400) และรหัส 400/401/403/404/409 | `npx @redocly/cli lint docs/api/openapi.yaml` | M |
| T05 | DESIGN.md (หน้าจอ, Flow, ข้อความภาษาไทย) | spec | T01, T03 | human-led | `docs/DESIGN.md` มี wireframe 4 หน้า (สร้างคำขอ, รายการ, รายละเอียด+Timeline, แผงสั่งการของ agent), ตาราง map ค่า enum → ภาษาไทย (สถานะ, หมวด, ความสำคัญ), ข้อความ error ภาษาไทยต่อฟิลด์ และปุ่มที่แสดงในแต่ละสถานะ | `npx prettier --check docs/DESIGN.md` + รีวิว | M |
| T06 | ฟังก์ชันล้วน `canTransition` และ `allowedTransitions` | api | T03 | agent-ready | `apps/api/src/domain/state-machine.ts` คืนผลตรงตาราง T03 ทุกคู่ (from, to) รวมคู่ที่ห้าม เช่น `new→resolved`, `closed→*` มี unit test แบบ table-driven ครอบคลุมทุกคู่ของ enum | `npm test -w @novadesk/api -- state-machine` | S |
| T07 | Drizzle schema + migration แรก (`users`, `requests`, `request_events`) | db | T03, T04 | agent-ready | มี `drizzle.config.ts` และสคริปต์ `db:generate`/`db:migrate`, enum ตรงสเปก, `request_events` ตามร่างใน ADR-0001 พร้อม index (`request_id`, `created_at`), migration รันบน DB ว่างผ่าน | `npm run db:up` แล้ว `npm run db:migrate -w @novadesk/api` แล้ว `podman exec novadesk-db psql -U novadesk -c "\d request_events"` | S |
| T08 | Seed ผู้ใช้ทดสอบ | db | T02, T07 | agent-ready | สคริปต์ `db:seed` ใส่ผู้ใช้ตาม T02 รันซ้ำได้โดยไม่ซ้ำ (idempotent) | `npm run db:seed -w @novadesk/api` 2 ครั้ง แล้ว `podman exec novadesk-db psql -U novadesk -c "select id, role from users"` | S |
| T09 | Middleware Mock Auth + Role guard | api | T02, T04 | agent-ready | ไม่มี/ผิดรูปแบบ Header → 401, role ไม่พอ → 403 (AC5, AC9), ใส่ `req.user` ให้ handler, `/health*` ไม่ต้องยืนยันตัวตน | `npm test -w @novadesk/api -- auth` | S |
| T10 | Repository interface + in-memory implementation | api | T04, T06 | agent-ready | `RequestRepository` (create, list, get, listEvents, assign, transition) ส่งผ่าน `createApp(deps)`, in-memory บันทึก event ทุกครั้งและคืน conflict เมื่อสถานะไม่ตรง (จำลองพฤติกรรม 409 ของ ADR) | `npm test -w @novadesk/api -- repository` และ `npm run typecheck` | M |
| T11 | `POST /requests` + validation ด้วย zod | api | T09, T10 | agent-ready | ผ่าน AC1–AC4: สร้างได้สถานะ `new`/priority `medium` พร้อม event `created`, title 4 ตัว → 400 ระบุฟิลด์ `title`, description 5001 ตัว → 400 ระบุฟิลด์ `description`, category ผิด → 400 | `npm test -w @novadesk/api -- requests.create` | M |
| T12 | `GET /requests` และ `GET /requests/:id` | api | T09, T10 | agent-ready | ใช้กฎการมองเห็นตาม T01 ข้อ 1, การกรอง/เรียงตาม T01 ข้อ 13, ไม่พบ → 404, ไม่มีสิทธิ์ดู → 403 หรือ 404 ตามสเปก T04 | `npm test -w @novadesk/api -- requests.read` | S |
| T13 | `POST /requests/:id/assign` | api | T09, T10 | agent-ready | ผ่าน AC6–AC9: `new→assigned` และ `assigned→assigned` (เปลี่ยนผู้รับงาน) บันทึกประวัติ, สถานะอื่น → 409 และข้อมูลไม่เปลี่ยน, requester → 403, ผู้รับงานไม่ถูกต้องตาม T01 ข้อ 5 → 400 | `npm test -w @novadesk/api -- requests.assign` | M |
| T14 | `POST /requests/:id/transitions` | api | T06, T09, T10 | agent-ready | ผ่าน AC10–AC13: ห้ามข้ามขั้น, `new→closed` พร้อมหมายเหตุ, `resolved→in_progress` (เปิดใหม่), `closed→*` ปฏิเสธ, บังคับหมายเหตุตาม T03, ทุกครั้งที่สำเร็จมี event | `npm test -w @novadesk/api -- requests.transition` | M |
| T15 | `GET /requests/:id/events` (Timeline) | api | T10, T12 | agent-ready | ผ่าน AC14: เรียงตาม `created_at` แต่ละรายการมีชื่อผู้กระทำ, เวลา, from→to, หมายเหตุ และรวม event มอบหมายตาม T01 ข้อ 11 | `npm test -w @novadesk/api -- requests.events` | S |
| T16 | Pg repository (ธุรกรรม + conditional update) | db | T07, T10 | human-led | ทำตามขั้นตอนใน ADR-0001: `canTransition` → `UPDATE … WHERE id AND status = $from RETURNING *` → 0 แถวให้ rollback/409 → `INSERT request_events` ใน `db.transaction` เดียว ไม่มี path อื่นที่ `UPDATE` สถานะตรง ๆ **เหตุผล human-led:** ความถูกต้องเมื่อมีผู้ใช้พร้อมกันเป็นจุดที่ผิดแล้วเสียหายแบบเงียบ (ประวัติหาย/สถานะผิดลำดับ) unit test จับไม่ได้ คนต้องออกแบบและรีวิวธุรกรรมเอง | `npm run db:up` แล้ว `npm test -w @novadesk/api -- pg-repository` | M |
| T17 | Integration test กับ DB จริง: race condition + ทุกการเปลี่ยนมี event | test | T16 | agent-ready | ยิง transition/assign เรื่องเดียวกันพร้อมกัน 2 คำขอ → สำเร็จ 1, ได้ 409 อีก 1 และมี event เพิ่มแค่ 1 แถว, ทุกการเปลี่ยนสถานะในชุดทดสอบมี event ตรงจำนวน (ข้อกำหนดใน Consequences ของ ADR) | `npm run db:up` แล้ว `npm test -w @novadesk/api -- integration` | M |
| T18 | ต่อ pg repository เข้า `server.ts` + CORS สำหรับ web | api | T16 | agent-ready | `npm run dev:api` แล้วสร้าง/อ่านคำขอผ่าน HTTP ได้จริง, `/health/db` ยังทำงาน, เปิด CORS เฉพาะ origin ของ web จาก env | `npm run dev:api` แล้ว `curl -H "<header ตาม T02>" http://localhost:4000/requests` | S |
| T19 | ตั้งค่า test ของ web + API client + ตาราง label ภาษาไทย | web | T04, T05 | agent-ready | เพิ่ม vitest ใน `apps/web`, client แบบ typed ตาม OpenAPI ส่ง Header Mock Auth, ฟังก์ชัน label คืนภาษาไทยครบทุกค่า enum ตาม DESIGN.md (AC15) โดยค่าที่ส่ง API ยังเป็นภาษาอังกฤษ (อ่าน `node_modules/next/dist/docs/` ก่อนตาม `apps/web/AGENTS.md`) | `npm test -w @novadesk/web` และ `npm run typecheck -w @novadesk/web` | S |
| T20 | ตัวเลือกผู้ใช้ทดสอบ (Mock Auth switcher) | web | T19 | agent-ready | เลือกผู้ใช้จากรายชื่อ T02 แล้วทุก request ส่ง Header ตามสัญญา, แสดง role ปัจจุบัน, เมนูของ agent ซ่อนเมื่อเป็น requester | `npm run lint -w @novadesk/web` และ `npm test -w @novadesk/web -- auth` | S |
| T21 | หน้าสร้างคำขอ | web | T11, T19 | agent-ready | ฟอร์มตาม DESIGN.md, validation ฝั่ง client ตรงกับสเปก (5–150, 10–5000), แสดง field error ภาษาไทยจากทั้ง client และ 400 ของ API, priority ค่าเริ่มต้น `medium`, สำเร็จแล้วไปหน้ารายละเอียด | `npm test -w @novadesk/web -- create` และ `npm run build -w @novadesk/web` | M |
| T22 | หน้ารายการคำขอ | web | T12, T19 | agent-ready | แสดงรายการตามสิทธิ์การมองเห็นของผู้ใช้, สถานะ/หมวด/ความสำคัญเป็นภาษาไทย, กรอง/เรียงตาม T01 ข้อ 13 | `npm test -w @novadesk/web -- list` | S |
| T23 | หน้ารายละเอียด + Timeline | web | T15, T19 | agent-ready | แสดงสถานะปัจจุบันและ Timeline เรียงตามเวลา แต่ละรายการมีผู้กระทำ เวลา (รูปแบบไทย) สถานะเดิม → ใหม่ และหมายเหตุ (AC14) | `npm test -w @novadesk/web -- detail` | M |
| T24 | แผงสั่งการของ agent (มอบหมาย / เปลี่ยนสถานะ) | web | T13, T14, T23 | agent-ready | แสดงเฉพาะปุ่มที่ `allowedTransitions` อนุญาต, ช่องหมายเหตุบังคับตาม T03, จัดการ 409 ด้วยข้อความภาษาไทยและโหลดข้อมูลใหม่, Timeline อัปเดตหลังสั่งการ | `npm test -w @novadesk/web -- agent-actions` | M |
| T25 | E2E test (Playwright) ครอบคลุม AC หลัก | test | T18, T21–T24 | agent-ready | สถานการณ์: requester สร้างคำขอ → agent มอบหมาย → มอบหมายซ้ำ → in_progress → resolved → เปิดใหม่ → resolved → closed แล้ว requester เห็น Timeline ครบ และกรณี AC2, AC5, AC9, AC10, AC13 | `npm run db:up` แล้ว `npx playwright test` | M |
| T26 | UAT และตรวจภาษาหน้าจอ | test | T25 | human-led | ผู้ใช้ตัวแทน (requester 1, agent 1) ทำครบ User Stories 1–8 ผ่าน, ไม่มีข้อความภาษาอังกฤษหลุดบนหน้าจอ (AC15), คำศัพท์ไทยเป็นที่ยอมรับ บันทึกผลใน `docs/tasks/uat-service-request.md` **เหตุผล human-led:** การยอมรับของผู้ใช้จริงและความเหมาะสมของภาษาเป็นการตัดสินของคน | ทำตาม checklist UAT ด้วยมือ | S |

## เหตุผลที่งานเป็น human-led

| ID | เหตุผล |
|---|---|
| T01 | เป็นการตัดสินใจทางธุรกิจ (การมองเห็นข้อมูล, สิทธิ์, หมายเหตุบังคับ) agent เดาเองไม่ได้ และคำตอบกำหนดสัญญาทุกชั้น |
| T02 | เป็นขอบเขตด้านความปลอดภัยและต้องวางให้ย้ายไป SSO ได้ ต้องตกลงกับเจ้าของระบบ SSO/ทีม infra |
| T03 | เป็นกฎธุรกิจหลักของระบบ (ห้ามข้ามขั้น, เปิดใหม่, ปิดเรื่องซ้ำ) ถ้าผิด api/web/test ผิดตามทั้งหมด เจ้าของผลิตภัณฑ์ต้องลงนาม |
| T04 | เป็นสัญญาระหว่าง web กับ api ที่ทุกงานถัดไปยึด การตั้งชื่อ endpoint และรูปแบบ error เปลี่ยนทีหลังแพง ต้องให้ทั้งสองฝั่งตกลงร่วมกัน |
| T05 | ต้องใช้วิจารณญาณด้าน UX และภาษาไทย (คำศัพท์ที่ผู้ใช้เข้าใจ) ต้องผ่านผู้ใช้หรือ designer |
| T16 | ความถูกต้องของธุรกรรมเมื่อมีผู้ใช้พร้อมกันผิดแล้วเสียหายแบบเงียบ และ in-memory test จับไม่ได้ ต้องให้คนออกแบบ/รีวิวเอง (agent เขียน T17 ช่วยพิสูจน์) |
| T26 | การยอมรับของผู้ใช้และความเหมาะสมของภาษาต้องให้คนตัดสิน |

## ลำดับการทำ (เส้นทางวิกฤต)

```text
T01 ─┬─ T02 ──────────┐
     └─ T03 ─┬────────┴─ T04 ─┬─ T07 ─ T08
             ├─ T05 ──────────┤
             └─ T06           ├─ T09, T10 ─ T11..T15 ─ T16 ─ T17 ─ T18
                              └─ T19 ─ T20..T24 ─────────────────────── T25 ─ T26
```

- งานที่ทำขนานได้หลัง T04: ฝั่ง api (T09–T15 ด้วย in-memory) และฝั่ง web (T19–T22 เรียก API ได้เมื่อ T11/T12 เสร็จ)
- T16 (human-led) เป็นคอขวด เริ่มได้ทันทีที่ T07 และ T10 เสร็จ ไม่ต้องรอ endpoint ครบ

# ADR-0001: วิธีเก็บประวัติการเปลี่ยนสถานะของคำขอ

- **สถานะ:** Proposed
- **วันที่:** 2026-11-21
- **เกี่ยวข้อง:** [docs/requirements/service-request.md](../requirements/service-request.md)

## Context

ตาม requirements ทุกการเปลี่ยนสถานะของคำขอต้องเก็บประวัติว่าใครเปลี่ยน เมื่อไร จากสถานะอะไรเป็นอะไร และหมายเหตุ แล้วแสดงเป็น Timeline ให้ทั้ง requester และ agent ดู

ข้อจำกัดของทีมและระบบ:

- ทีมเล็ก ใช้ PostgreSQL 18 กับ Drizzle ORM (`drizzle-orm` + `drizzle-kit`) และ Express ใน `apps/api`
- โค้ดเดิมใช้การฉีด dependency ผ่าน `createApp(deps)` แล้วทดสอบด้วย vitest + supertest ได้โดยไม่ต้องมี DB จริง
- agent หลายคนอาจกดเปลี่ยนสถานะหรือมอบหมายเรื่องเดียวกันพร้อมกัน ต้องไม่เกิดสถานะผิดลำดับ และประวัติต้องไม่หาย
- ผู้กระทำ (actor) มาจาก Mock Auth ผ่าน Header ซึ่งรู้แค่ในชั้นแอปพลิเคชัน ฐานข้อมูลไม่รู้ และอีกไม่นานจะเปลี่ยนเป็น SSO
- จะมีการบันทึกการมอบหมายลง Timeline ด้วยหรือไม่ ยังเป็น Open Question ดังนั้นวิธีที่เลือกต้องรองรับเหตุการณ์ประเภทอื่นนอกจากการเปลี่ยนสถานะได้

## Options

### (A) ตาราง `request_events` แยก

ใช้ตาราง append-only หนึ่งแถวต่อหนึ่งเหตุการณ์ (`request_id`, `actor_id`, `from_status`, `to_status`, `note`, `created_at`) แอปเขียนลงตารางนี้ในธุรกรรมเดียวกับการ `UPDATE` สถานะ

### (B) คอลัมน์ JSONB ในตารางคำขอ

เพิ่มคอลัมน์ `history jsonb` ในตาราง `requests` แล้วต่อ object ใหม่เข้าไปใน array ทุกครั้งที่เปลี่ยนสถานะ

### (C) Trigger บันทึก Audit อัตโนมัติ

ใช้ trigger `AFTER UPDATE OF status ON requests` ใน PostgreSQL ให้เขียนลงตาราง audit เอง โดยแอปไม่ต้องเขียน event

### Trade-off

| ด้าน | (A) ตาราง `request_events` | (B) JSONB ในคำขอ | (C) Trigger Audit |
| --- | --- | --- | --- |
| **การ Query Timeline** | ดีมาก: `SELECT … WHERE request_id = $1 ORDER BY created_at` ใส่ index ได้ JOIN `users` เพื่อเอาชื่อได้ และ query ข้ามคำขอได้ เช่น "ทุกอย่างที่ agent X ทำวันนี้" | ดึงเรื่องเดียวได้ง่ายเพราะมาพร้อมแถวคำขอ แต่ query ข้ามคำขอต้องใช้ `jsonb_array_elements` ซึ่งช้าและเขียนยาก ใช้ FK ไป `users` ไม่ได้ และแถวคำขอใหญ่ขึ้นเรื่อย ๆ จนทุกการอ่านรายการคำขอต้องลากประวัติมาด้วย | เท่ากับ (A) เพราะผลลัพธ์ก็เป็นตารางเหมือนกัน แต่โครงสร้างมักออกแบบเพื่อ audit ทั่วไป (เก็บ old/new row) จึงต้องแปลงก่อนแสดงเป็น Timeline |
| **ความถูกต้องเมื่อมีผู้ใช้พร้อมกัน** | ดี: ทำ conditional update `UPDATE … SET status = $to WHERE id = $id AND status = $from RETURNING *` แล้ว insert event ในธุรกรรมเดียวกัน ถ้ามีอีกคนเปลี่ยนไปก่อน update จะได้ 0 แถว ก็ตอบ `409` ได้ทันที และเพราะเป็นการ insert อย่างเดียว ประวัติจึงไม่ทับกัน | เสี่ยง: ถ้าอ่าน array มาต่อในแอปแล้วเขียนกลับ จะเกิด lost update ต้องเขียน SQL `history = history \|\| $new` ใน `UPDATE` เดียวกับสถานะทุกครั้ง ทำได้ แต่ลืมได้ง่ายและไม่มีอะไรบังคับ | ดีในแง่ว่าไม่พลาดการบันทึก แม้แก้สถานะจากนอกแอป แต่ trigger ไม่รู้ว่าใครทำและไม่รู้หมายเหตุ ต้องส่งผ่าน `SET LOCAL app.user_id` ในทุกธุรกรรม ถ้าลืมหรือ connection pool ใช้ค่าค้างจากคนอื่น ประวัติจะบันทึกผู้กระทำผิดคนแบบเงียบ ๆ ส่วนการกันสถานะผิดลำดับยังต้องทำในแอปอยู่ดี |
| **ความง่ายในการทดสอบ** | ง่ายที่สุด: กฎ state machine เป็นฟังก์ชันล้วน ส่วน repository ทำ in-memory ได้สำหรับ API test และมี integration test กับ DB จริงเฉพาะส่วนธุรกรรม | ปานกลาง: ทดสอบในแอปได้ แต่ต้องตรวจโครง JSON เอง เพราะ DB ไม่ validate และ type ของ Drizzle (`jsonb().$type<…>()`) มีผลแค่ตอน compile | ยากที่สุด: logic อยู่ใน DB จึงต้องรัน PostgreSQL จริงทุกครั้งที่ทดสอบ in-memory fake ไม่ครอบคลุมพฤติกรรมของ trigger |
| **ความเข้ากับ Drizzle / ทีมเล็ก** | ดี: นิยามตารางด้วย `pgTable` ใช้ `drizzle-kit generate` ได้ตรง ๆ และใช้ `db.transaction` | ดี: ประกาศคอลัมน์ `jsonb` ได้ แต่การ append ต้องเขียน `sql\`\`` เอง | ไม่ดี: Drizzle ไม่จัดการ trigger/function ต้องเขียน SQL ด้วยมือใน `drizzle-kit generate --custom` และ logic จะกระจายอยู่สองที่ |

## Decision

เลือก **(A) ตาราง `request_events` แยก** โดยเขียน event จากชั้นแอปพลิเคชันในธุรกรรมเดียวกับการเปลี่ยนสถานะ

เหตุผล:

1. **ตรงกับข้อมูลที่ Timeline ต้องใช้:** actor และหมายเหตุมีอยู่แค่ในชั้นแอป (จาก Header และต่อไปจาก SSO) ถ้าบันทึกจากแอปเลยก็ไม่ต้องส่งค่าเข้า DB ผ่าน session variable ซึ่งเป็นจุดอ่อนหลักของ (C)
2. **กันการเปลี่ยนสถานะพร้อมกันได้ด้วยกลไกเดียว:** conditional update ที่มี `WHERE status = $from` ทำให้ตรวจ state machine และกัน race condition ได้ในคำสั่งเดียว ส่วนการ insert event ในธุรกรรมเดียวกันทำให้สถานะกับประวัติไม่มีวันไม่ตรงกัน
3. **ทดสอบง่ายตามแพทเทิร์นเดิมของ repo:** ใช้ DI ผ่าน `createApp(deps)` ได้ต่อ ทดสอบ API ด้วย in-memory repository และทดสอบกับ DB จริงเฉพาะส่วน pg repository
4. **ใช้ Drizzle ได้ตามปกติทั้งหมด:** ไม่มี SQL ที่ต้องดูแลเองนอก schema คนในทีมเล็กอ่านโค้ดที่เดียวก็เข้าใจ
5. **ขยายได้:** เพิ่มคอลัมน์ `type` (`created` / `status_changed` / `assigned`) ก็รองรับการมอบหมายใน Timeline ได้ ถ้า Open Question นั้นตอบว่าต้องการ โดยไม่ต้องเปลี่ยนโครงสร้าง

ร่างโครงตาราง (ปรับได้ตอนออกแบบ schema):

| คอลัมน์ | ชนิด | หมายเหตุ |
| --- | --- | --- |
| `id` | bigint identity | PK |
| `request_id` | FK → `requests.id` | index (`request_id`, `created_at`) |
| `actor_id` | FK → `users.id` | |
| `type` | enum | `created`, `status_changed` (เพิ่ม `assigned` ได้ภายหลัง) |
| `from_status` | enum, nullable | null สำหรับ `created` |
| `to_status` | enum, nullable | |
| `note` | text, nullable | |
| `created_at` | timestamptz default `now()` | |

ขั้นตอนเปลี่ยนสถานะใน repository (ภายใน `db.transaction`):

1. ตรวจกฎด้วยฟังก์ชันล้วน `canTransition(from, to)`
2. `UPDATE requests SET status = $to, updated_at = now() WHERE id = $id AND status = $from RETURNING *`
3. ถ้าไม่มีแถวคืนมา ให้ rollback แล้วตอบ `409` (มีคนเปลี่ยนไปก่อน หรือสถานะไม่ตรง)
4. `INSERT INTO request_events …`

## Consequences

**ผลดี**

- Timeline อ่านจาก query เดียวที่มี index และ JOIN ชื่อผู้กระทำได้
- สถานะกับประวัติเปลี่ยนพร้อมกันเสมอ คนที่กดทีหลังได้ `409` แทนการเขียนทับ
- ทดสอบได้ทั้งแบบไม่มี DB และแบบมี DB จริง ตามแพทเทิร์นใน `apps/api/src/app.test.ts`

**ผลเสีย / สิ่งที่ต้องระวัง**

- ถ้ามีการแก้สถานะนอกแอป เช่น SQL ด้วยมือหรือสคริปต์ย้ายข้อมูล จะไม่มีประวัติ ทีมต้องตกลงกันว่าการเปลี่ยนสถานะต้องผ่าน repository เท่านั้น
- ต้องรักษาวินัยว่าทุก path ที่เปลี่ยนสถานะต้องเรียกฟังก์ชันเดียวกันใน repository ห้าม `UPDATE` สถานะตรง ๆ ที่อื่น ให้บังคับด้วย code review และ integration test ที่ตรวจว่าการเปลี่ยนสถานะทุกครั้งมี event
- ตาราง event โตเรื่อย ๆ แต่ขนาดระดับองค์กรขนาดเล็กไม่น่ามีปัญหา และมี index รองรับแล้ว

**ทบทวนใหม่เมื่อ**

- ต้องการ audit ระดับ compliance ที่ครอบคลุมการแก้ไขจากนอกแอปด้วย ตอนนั้นค่อยพิจารณาเพิ่ม (C) เป็นตาข่ายสำรอง ควบคู่กับ (A) ไม่ใช่แทน (A)

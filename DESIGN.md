---
version: alpha
name: NovaDesk
description: Design system ของ NovaDesk ระบบแจ้งและติดตามคำขอบริการภายในองค์กร หน้าจอภาษาไทย เน้นอ่านง่าย น่าเชื่อถือ ไม่ฉูดฉาด สร้างบน Tailwind CSS 4 โดยค่าสีทุกตัวตรงกับ Palette มาตรฐานของ Tailwind 4 (ค่า oklch จาก tailwindcss/theme.css)
colors:
  # Brand / interaction (Tailwind blue)
  primary: "oklch(48.8% 0.243 264.376)" # blue-700
  primary-hover: "oklch(42.4% 0.199 265.638)" # blue-800
  on-primary: "#ffffff" # white
  focus-ring: "oklch(62.3% 0.214 259.815)" # blue-500

  # Neutrals (Tailwind slate)
  background: "oklch(98.4% 0.003 247.858)" # slate-50
  surface: "#ffffff" # white
  surface-muted: "oklch(96.8% 0.007 247.896)" # slate-100
  border: "oklch(92.9% 0.013 255.508)" # slate-200
  border-strong: "oklch(86.9% 0.022 252.894)" # slate-300
  on-surface: "oklch(20.8% 0.042 265.755)" # slate-900
  on-surface-muted: "oklch(44.6% 0.043 257.281)" # slate-600
  disabled: "oklch(70.4% 0.04 256.788)" # slate-400

  # Feedback
  error: "oklch(50.5% 0.213 27.518)" # red-700

  # Service request status: new → sky
  status-new-bg: "oklch(95.1% 0.026 236.824)" # sky-100
  status-new-text: "oklch(44.3% 0.11 240.79)" # sky-800
  status-new-dot: "oklch(58.8% 0.158 241.966)" # sky-600

  # assigned → violet
  status-assigned-bg: "oklch(94.3% 0.029 294.588)" # violet-100
  status-assigned-text: "oklch(43.2% 0.232 292.759)" # violet-800
  status-assigned-dot: "oklch(54.1% 0.281 293.009)" # violet-600

  # in_progress → amber
  status-in-progress-bg: "oklch(96.2% 0.059 95.617)" # amber-100
  status-in-progress-text: "oklch(47.3% 0.137 46.201)" # amber-800
  status-in-progress-dot: "oklch(66.6% 0.179 58.318)" # amber-600

  # resolved → emerald
  status-resolved-bg: "oklch(95% 0.052 163.051)" # emerald-100
  status-resolved-text: "oklch(43.2% 0.095 166.913)" # emerald-800
  status-resolved-dot: "oklch(59.6% 0.145 163.225)" # emerald-600

  # closed → slate
  status-closed-bg: "oklch(96.8% 0.007 247.896)" # slate-100
  status-closed-text: "oklch(37.2% 0.044 257.287)" # slate-700
  status-closed-dot: "oklch(55.4% 0.046 257.417)" # slate-500
typography:
  headline-lg:
    fontFamily: IBM Plex Sans Thai
    fontSize: 1.875rem # text-3xl
    fontWeight: 600
    lineHeight: 1.4
  headline-md:
    fontFamily: IBM Plex Sans Thai
    fontSize: 1.5rem # text-2xl
    fontWeight: 600
    lineHeight: 1.4
  headline-sm:
    fontFamily: IBM Plex Sans Thai
    fontSize: 1.25rem # text-xl
    fontWeight: 600
    lineHeight: 1.5
  title-md:
    fontFamily: IBM Plex Sans Thai
    fontSize: 1.125rem # text-lg
    fontWeight: 600
    lineHeight: 1.6
  body-lg:
    fontFamily: IBM Plex Sans Thai
    fontSize: 1.125rem # text-lg
    fontWeight: 400
    lineHeight: 1.75
  body-md:
    fontFamily: IBM Plex Sans Thai
    fontSize: 1rem # text-base
    fontWeight: 400
    lineHeight: 1.75
  body-sm:
    fontFamily: IBM Plex Sans Thai
    fontSize: 0.875rem # text-sm
    fontWeight: 400
    lineHeight: 1.7
  label-md:
    fontFamily: IBM Plex Sans Thai
    fontSize: 0.875rem # text-sm
    fontWeight: 500
    lineHeight: 1.5
  label-sm:
    fontFamily: IBM Plex Sans Thai
    fontSize: 0.75rem # text-xs
    fontWeight: 500
    lineHeight: 1.5
  code-sm:
    fontFamily: IBM Plex Mono
    fontSize: 0.875rem # text-sm
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: 0px
  sm: 0.25rem # rounded-sm
  md: 0.375rem # rounded-md
  lg: 0.5rem # rounded-lg
  xl: 0.75rem # rounded-xl
  full: 9999px # rounded-full
spacing:
  base: 0.25rem # Tailwind spacing unit (1 = 4px)
  xs: 0.25rem # 1
  sm: 0.5rem # 2
  md: 1rem # 4
  lg: 1.5rem # 6
  xl: 2rem # 8
  2xl: 3rem # 12
  gutter: 1.5rem # gap-6
  page-margin: 1rem # px-4 (มือถือ), sm:px-6, lg:px-8
  content-max-width: 80rem # max-w-7xl
  form-max-width: 42rem # max-w-2xl
  control-height: 2.5rem # h-10
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 0.5rem 1rem
    height: "{spacing.control-height}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.disabled}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 0.5rem 1rem
    height: "{spacing.control-height}"
  button-secondary-hover:
    backgroundColor: "{colors.surface-muted}"
  button-secondary-disabled:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.disabled}"
  status-badge:
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 0.125rem 0.625rem
  status-badge-new:
    backgroundColor: "{colors.status-new-bg}"
    textColor: "{colors.status-new-text}"
  status-badge-assigned:
    backgroundColor: "{colors.status-assigned-bg}"
    textColor: "{colors.status-assigned-text}"
  status-badge-in-progress:
    backgroundColor: "{colors.status-in-progress-bg}"
    textColor: "{colors.status-in-progress-text}"
  status-badge-resolved:
    backgroundColor: "{colors.status-resolved-bg}"
    textColor: "{colors.status-resolved-text}"
  status-badge-closed:
    backgroundColor: "{colors.status-closed-bg}"
    textColor: "{colors.status-closed-text}"
  status-dot-new:
    backgroundColor: "{colors.status-new-dot}"
    rounded: "{rounded.full}"
    size: 0.375rem
  status-dot-assigned:
    backgroundColor: "{colors.status-assigned-dot}"
    rounded: "{rounded.full}"
    size: 0.375rem
  status-dot-in-progress:
    backgroundColor: "{colors.status-in-progress-dot}"
    rounded: "{rounded.full}"
    size: 0.375rem
  status-dot-resolved:
    backgroundColor: "{colors.status-resolved-dot}"
    rounded: "{rounded.full}"
    size: 0.375rem
  status-dot-closed:
    backgroundColor: "{colors.status-closed-dot}"
    rounded: "{rounded.full}"
    size: 0.375rem
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  empty-state:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.2xl}"
  form-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 0.5rem 0.75rem
    height: "{spacing.control-height}"
  form-field-label:
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
  form-field-helper:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-sm}"
  form-field-error:
    textColor: "{colors.error}"
  form-field-disabled:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.disabled}"
---

# NovaDesk Design System

## Overview

NovaDesk คือระบบแจ้งและติดตามคำขอบริการภายในองค์กร ผู้ใช้หลักคือพนักงานทั่วไป (requester) และเจ้าหน้าที่ผู้รับงาน (agent) ที่เปิดหน้าจอนี้ทั้งวันในสำนักงาน บุคลิกของหน้าจอจึงต้อง **สงบ เป็นระเบียบ และน่าเชื่อถือ** เหมือนเอกสารราชการที่จัดหน้าดี ไม่ใช่แอปการตลาด

- **อ่านง่ายก่อนสวยงาม**: ข้อความภาษาไทยต้องมีระยะบรรทัดกว้างพอสำหรับสระบน สระล่าง และวรรณยุกต์ ขนาดตัวอักษรเนื้อหาไม่ต่ำกว่า 16px
- **ไม่ฉูดฉาด**: พื้นหลังเป็นเทาอมฟ้าอ่อน (slate) สีน้ำเงิน (blue) ใช้เฉพาะจุดที่ต้องกดหรือโฟกัส สีอื่นสงวนไว้สื่อ "สถานะ" ของคำขอเท่านั้น
- **ข้อมูลหนาแน่นพอดี**: หน้ารายการต้องสแกนได้เร็ว จึงใช้ตารางและการ์ดที่มีขอบบาง ไม่ใช้เงาหนักหรือภาพประกอบใหญ่
- **ทุกอย่างมาจาก Tailwind CSS 4**: Token ทุกตัวตรงกับ Utility Class มาตรฐานของ Tailwind (ระบุไว้ในคอมเมนต์ข้าง Token) เพื่อให้นำไปใช้ได้ทันทีโดยไม่ต้องกำหนดสีเอง

## Colors

Palette ใช้เฉพาะสีมาตรฐานของ Tailwind 4 ค่าใน Token คัดลอกตรงจาก `tailwindcss/theme.css` (รูปแบบ oklch)

- **Primary — Office Blue (`blue-700`)**: สีของการกระทำหลัก ปุ่มหลัก ลิงก์ และสถานะที่เลือกอยู่ ใช้ `blue-800` เมื่อ hover และ `blue-500` เป็นวงแหวนโฟกัส คอนทราสต์กับตัวอักษรสีขาวเกิน 4.5:1
- **Neutral — Slate**: โครงของทั้งระบบ พื้นหลังหน้า `slate-50` พื้นผิวการ์ดสีขาว ขอบ `slate-200`/`slate-300` ข้อความหลัก `slate-900` ข้อความรอง `slate-600`
- **Error — Red (`red-700`)**: ใช้เฉพาะข้อความผิดพลาดของฟอร์มและการแจ้งเตือนที่ทำลายข้อมูล (เป็นสีเดียวนอก 6 Palette หลัก เพราะผู้ใช้คุ้นกับสีแดงว่าหมายถึงข้อผิดพลาด)

### สีสถานะคำขอ

สถานะทั้ง 5 ตาม Status Flow ใน `docs/requirements/service-request.md` แต่ละสถานะมี Token 3 ตัว คือ `-bg` (พื้น ระดับ 100) `-text` (ตัวอักษร ระดับ 700–800 คอนทราสต์กับพื้นเกิน 4.5:1) และ `-dot` (จุดสีหรือเส้น Timeline ระดับ 500–600)

| ค่า API | ป้ายภาษาไทย | Palette | Tailwind Class ของ Badge | ความหมายของสี |
|---|---|---|---|---|
| `new` | ใหม่ | sky | `bg-sky-100 text-sky-800` | ฟ้าอ่อน รอการคัดแยก |
| `assigned` | มอบหมายแล้ว | violet | `bg-violet-100 text-violet-800` | มีเจ้าของงานแล้ว |
| `in_progress` | กำลังดำเนินการ | amber | `bg-amber-100 text-amber-800` | อยู่ระหว่างทำ ต้องจับตา |
| `resolved` | แก้ไขแล้ว | emerald | `bg-emerald-100 text-emerald-800` | ปัญหาได้รับการแก้ |
| `closed` | ปิดแล้ว | slate | `bg-slate-100 text-slate-700` | จบงาน ลดความเด่นลง |

ชื่อ Token ใช้ขีดกลาง (`status-in-progress-*`) ส่วนค่าที่รับส่งผ่าน API ยังเป็น `in_progress` ตามสเปก

## Typography

ใช้ **IBM Plex Sans Thai** (โหลดผ่าน `next/font/google` subset `thai` และ `latin`) ซึ่งออกแบบให้ภาษาไทยและอังกฤษมีน้ำหนักเสมอกัน ดูเป็นทางการแต่ไม่แข็ง ตัวเลขและรหัสคำขอใช้ **IBM Plex Mono**

- **Headline**: น้ำหนัก 600 ระยะบรรทัด 1.4–1.5 ใช้กับหัวหน้าและหัวการ์ด หน้าหนึ่งมี `headline-lg` ได้เพียงหนึ่งจุด
- **Body**: 16px น้ำหนัก 400 ระยะบรรทัด 1.75 (`leading-7`) เผื่อพื้นที่ให้สระและวรรณยุกต์ซ้อน
- **Label**: 14px น้ำหนัก 500 สำหรับ label ของฟอร์ม หัวตาราง และปุ่ม
- **Label-sm**: 12px น้ำหนัก 500 ใช้กับ Badge เท่านั้น ห้ามใช้กับเนื้อหาที่ต้องอ่านยาว
- ใช้น้ำหนักไม่เกินสองระดับต่อหน้าจอ (400 และ 600 หรือ 500)

## Layout

- ใช้สเกลระยะของ Tailwind (1 หน่วย = 4px) ระยะที่ใช้บ่อยคือ 2, 4, 6, 8, 12
- เนื้อหาหลักกว้างไม่เกิน `max-w-7xl` จัดกึ่งกลาง ขอบข้าง `px-4 sm:px-6 lg:px-8`
- หน้าฟอร์มกว้างไม่เกิน `max-w-2xl` ให้ช่องกรอกไม่ยาวเกินสายตา
- ฟอร์มเรียง label อยู่เหนือช่องกรอก ระยะระหว่าง field `space-y-6`
- รองรับมือถือ: หน้ารายการเปลี่ยนจากตารางเป็นรายการการ์ดซ้อนกันเมื่อจอแคบกว่า `md`
- ปุ่มและช่องกรอกสูงอย่างน้อย 40px (`h-10`) เพื่อกดได้สะดวก

## Elevation & Depth

ระบบนี้เป็นแบบ **แบนและแยกชั้นด้วยขอบ** ไม่พึ่งเงา

- ชั้นที่ 0: พื้นหลังหน้า `slate-50`
- ชั้นที่ 1: การ์ดและตารางสีขาว ขอบ `border border-slate-200` อาจเพิ่ม `shadow-xs` ได้เพียงเล็กน้อย
- ชั้นที่ 2: เมนูดรอปดาวน์และ Dialog ใช้ `shadow-lg` ร่วมกับขอบ เป็นที่เดียวที่อนุญาตให้ใช้เงาชัด
- สถานะโฟกัสใช้ `focus-visible:ring-2 ring-blue-500 ring-offset-2` เสมอ ห้ามลบ outline โดยไม่มีสิ่งทดแทน

## Shapes

มุมโค้งเล็กน้อย ให้ความรู้สึกเรียบร้อยแบบเครื่องมือทำงาน

- ปุ่ม ช่องกรอก: `rounded-md` (6px)
- การ์ด ตาราง Empty state: `rounded-lg` (8px)
- Dialog: `rounded-xl` (12px)
- Status badge: `rounded-full` เพื่อให้แยกออกจากปุ่มได้ชัด
- ไม่ผสมมุมแหลมกับมุมโค้งในกลุ่มเดียวกัน

## Components

### button-primary
การกระทำหลักของหน้า เช่น "ส่งคำขอ" "บันทึก" มีได้ปุ่มเดียวต่อหนึ่งพื้นที่
`inline-flex h-10 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:bg-slate-100 disabled:text-slate-400`
ระหว่างส่งข้อมูลให้ปิดการกดและเปลี่ยนข้อความ เช่น "กำลังส่ง…"

### button-secondary
การกระทำรอง เช่น "ยกเลิก" "ย้อนกลับ" วางไว้ซ้ายของ button-primary
`inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:text-slate-400`

### status-badge
แสดงสถานะคำขอด้วยข้อความภาษาไทยเสมอ สีเป็นตัวเสริม ไม่ใช่ตัวสื่อความหมายเพียงอย่างเดียว
`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium` ต่อด้วยคลาสสีตามตารางในหัวข้อ Colors
อาจมีจุดสีนำหน้า (component `status-dot-*`: `size-1.5 rounded-full bg-<palette>-600` หรือ `bg-slate-500` สำหรับ closed) ใช้ซ้ำเป็นจุดบนเส้น Timeline ได้ โดยใส่ `aria-hidden="true"` ให้จุด
ควรมี map เดียวในโค้ดที่แปลงค่า API → ป้ายไทย → คลาสสี เพื่อไม่ให้แต่ละหน้ากำหนดสีเอง

### card
กล่องเนื้อหาหลัก เช่น รายละเอียดคำขอ Timeline สรุปข้อมูล
`rounded-lg border border-slate-200 bg-white p-6` หัวการ์ดใช้ `text-lg font-semibold text-slate-900`
การ์ดที่กดได้ทั้งใบให้เพิ่ม `hover:border-slate-300` และต้องเป็น `<a>` หรือ `<button>` จริง

### empty-state
แสดงเมื่อไม่มีข้อมูล เช่น "ยังไม่มีคำขอ" ต้องบอกว่าเกิดอะไรขึ้นและควรทำอะไรต่อ
`flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center`
ประกอบด้วย ไอคอนเส้นสี `slate-400` (ตกแต่ง ใส่ `aria-hidden`) หัวข้อ `text-base font-semibold text-slate-900` คำอธิบาย `text-sm text-slate-600` และปุ่ม button-primary หนึ่งปุ่มถ้ามีการกระทำที่ทำได้

### form-field
ชุด label + ช่องกรอก + ข้อความช่วย + ข้อความผิดพลาด
- Label: `block text-sm font-medium text-slate-900` ผูกกับช่องกรอกด้วย `htmlFor` = `id` ของช่องกรอก ช่องบังคับกรอกให้ต่อท้ายด้วย `*` สี `red-700` พร้อมข้อความ "(จำเป็น)" สำหรับ screen reader
- Input/Select/Textarea: `mt-1.5 block h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:bg-slate-100 disabled:text-slate-400` (textarea ใช้ `h-auto min-h-28 py-2`)
- ข้อความช่วย: `mt-1.5 text-sm text-slate-600` ผูกด้วย `aria-describedby`
- ข้อผิดพลาด: ขอบเป็น `border-red-700` ข้อความ `mt-1.5 text-sm text-red-700` ใส่ `aria-invalid="true"` บนช่องกรอก และผูกข้อความด้วย `aria-describedby` ข้อความเป็นภาษาไทยที่บอกวิธีแก้ เช่น "กรุณากรอกหัวข้อไม่เกิน 200 ตัวอักษร"

## Do's and Don'ts

- Do ทุก input, select และ textarea ต้องมี `<label>` ที่ผูกด้วย `htmlFor` ตรงกับ `id` ของช่องกรอก ห้ามใช้ placeholder แทน label
- Don't ห้ามใช้สีนอก Token ใน DESIGN.md นี้ ไม่ใช้ค่าสีแบบกำหนดเอง (`bg-[#...]`, `style={{ color }}`) และไม่ใช้ Palette อื่นของ Tailwind ที่ไม่ได้ระบุไว้
- Do ใช้สีสถานะเฉพาะกับสถานะคำขอเท่านั้น ห้ามนำ violet, amber, sky ไปใช้ตกแต่งส่วนอื่น
- Do แสดงชื่อสถานะ หมวดหมู่ และความสำคัญเป็นภาษาไทยเสมอ ค่า API คงเป็นภาษาอังกฤษ
- Don't ห้ามสื่อความหมายด้วยสีอย่างเดียว ต้องมีข้อความกำกับทุกครั้ง
- Do รักษาคอนทราสต์ตาม WCAG AA (4.5:1 สำหรับข้อความปกติ) ข้อความรองใช้ `slate-600` (on-surface-muted) และ placeholder ใช้ `slate-500` ได้เท่านั้น
- Do ใช้ button-primary ได้หนึ่งปุ่มต่อหนึ่งพื้นที่การทำงาน
- Don't ห้ามลบวงแหวนโฟกัสโดยไม่มีสิ่งทดแทน ทุกส่วนที่กดได้ต้องใช้งานด้วยคีย์บอร์ดได้
- Don't ห้ามใช้ระยะบรรทัดต่ำกว่า 1.5 กับข้อความภาษาไทย และห้ามเนื้อหาเล็กกว่า 14px
- Do สถานะ disabled ใช้ `slate-400` ซึ่งคอนทราสต์ต่ำกว่า 4.5:1 โดยตั้งใจ (WCAG ยกเว้นส่วนควบคุมที่ใช้งานไม่ได้) จึงต้องมีเหตุผลหรือข้อความบอกผู้ใช้ว่าทำไมกดไม่ได้
- Don't ห้ามใช้ gradient เงาหนัก หรือแอนิเมชันที่ไม่จำเป็น

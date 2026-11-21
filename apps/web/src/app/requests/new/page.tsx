import Link from 'next/link'
import { NewRequestForm } from './new-request-form'

export default function NewRequestPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/requests" className="text-sm font-medium text-blue-700 hover:text-blue-800">
        ← กลับไปรายการคำขอ
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-slate-900">แจ้งคำขอ</h1>
      <p className="mt-1 text-sm text-slate-600">กรอกข้อมูลให้ครบทุกช่องที่มีเครื่องหมาย * แล้วกดส่งคำขอ</p>

      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <NewRequestForm />
      </div>
    </main>
  )
}

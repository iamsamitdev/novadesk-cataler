import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import Link from 'next/link'
import { Suspense } from 'react'
import { RoleSwitcher } from './role-switcher'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'NovaDesk',
  description: 'ระบบแจ้งและติดตามคำขอบริการภายในองค์กร',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="th" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/requests" className="text-base font-semibold text-slate-900">
              NovaDesk
            </Link>
            {/* RoleSwitcher อ่าน Cookie จึงอยู่ใน Suspense เพื่อให้ส่วนอื่นเป็น static shell */}
            <Suspense fallback={<div className="h-9" />}>
              <RoleSwitcher />
            </Suspense>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}

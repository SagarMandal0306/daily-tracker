import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Solo Leveling — Personal Life Tracker',
  description:
    'Your personal operating system. Track habits, time, expenses, and goals in one place.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="app-body">
        <Navbar />
        <main className="app-main">{children}</main>
      </body>
    </html>
  )
}

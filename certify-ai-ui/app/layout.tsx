import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Certify AI - Compliance Management',
  description: 'AI-powered compliance and certification management system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  )
}

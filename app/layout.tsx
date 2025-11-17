import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'DK Barbers - Prenota il tuo Appuntamento',
  description: 'Sistema di prenotazione online per DK Barbers. Scegli il tuo servizio e prenota subito.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="it" className="dark">
      <body className={`font-sans antialiased relative`}>
        <div 
          className="fixed inset-0 -z-10"
          style={{
            background: 'radial-gradient(circle at 20% 50%, rgba(74, 123, 167, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(232, 69, 69, 0.12) 0%, transparent 50%), linear-gradient(135deg, rgba(74, 123, 167, 0.05) 0%, rgba(232, 69, 69, 0.05) 100%)',
          }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  )
}

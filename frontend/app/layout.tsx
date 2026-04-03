import './globals.css'
import Navbar from '@/components/navbar'

export const metadata = {
  title: 'SmartFlow AI',
  description: 'Simple AI dashboard for supply chain prediction and route recommendations',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  )
}
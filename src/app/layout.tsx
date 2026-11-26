import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FinzApp — Finanzas personales',
  description: 'Registro de finanzas personales, cuotas futuras y metas en ARS.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

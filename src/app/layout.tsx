import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SIDARA Admin",
  description: "Dashboard pengelolaan SIDARA",
  icons: {
    icon: '/images/logo_desa.png?v=3',
    shortcut: '/images/logo_desa.png?v=3',
    apple: '/images/logo_desa.png?v=3',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} antialiased h-full`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full font-sans bg-surface-bright text-on-surface selection:bg-primary selection:text-white">
        {children}
      </body>
    </html>
  );
}

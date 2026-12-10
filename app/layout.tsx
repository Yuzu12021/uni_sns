
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

import Header from "../components/Header";
import FloatingNav from "../components/FloatingNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "UniT | 学内限定クリエイティブSNS",
    template: "%s | UniT",
  },
  description:
    "学生の「つくりたい」をつなぐ、学内限定のクリエイティブSNS。企画の投稿、作品の共有、制作メンバーの募集ができます。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />

        {children}

        <Suspense fallback={null}>
          <FloatingNav />
        </Suspense>
      </body>
    </html>
  );
}

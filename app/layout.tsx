import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"], // <-- "latin"만 남기세요
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  title: "인맥 관리 대시보드",
  description: "연락해야 할 사람들을 관리하는 대시보드",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${notoSans.variable} antialiased bg-gray-50 text-slate-900`}
      >
        {children}
      </body>
    </html>
  );
}

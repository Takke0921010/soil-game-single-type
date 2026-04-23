import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2045への選択 | 除去土壌と社会のトレードオフ",
  description: "福島県外での除去土壌処理について対話しながら考える教育型ボードゲームのデジタル試作版",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full bg-[#f5f4f0]">{children}</body>
    </html>
  );
}

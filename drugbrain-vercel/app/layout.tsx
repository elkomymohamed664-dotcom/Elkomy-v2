import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DrugBrain Intelligence OS — مساعد صيدلي ذكي",
  description: "ابحث عن أي دواء، حلل روشتات، افحص تعارضات، فسّر تحاليل — مع كتب Hazem Ewida + Groq",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: "Tajawal, system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}

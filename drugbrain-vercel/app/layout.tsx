import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DrugBrain Intelligence OS",
  description: "مساعد صيدلي ذكي — روشتات، استفسارات، تعارضات، تحاليل",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import PortalNav from "@/components/PortalNav";
import { PatientProvider } from "@/lib/patient-context";

export const metadata: Metadata = {
  title: "Pharmacy Brain — بوابة الصيدلة الذكية",
  description: "Pharmacy Brain: حلل روشتات، فسّر تحاليل، افحص تعارضات، اسأل عن أي دواء — بتصميم 3D مستقبلي + قراءة محسّنة",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: "Tajawal, system-ui, sans-serif" }}>
        <PatientProvider>
          <div className="min-h-screen flex flex-col lg:flex-row">
            <PortalNav />
            <div className="flex-1 min-w-0">
              {children}
              <footer className="mt-10 text-center text-xs text-white/25 py-6 border-t border-white/5 mx-4">
                Pharmacy Brain · Hazem Ewida · للتعليم فقط — مش بديل عن الطبيب/الصيدلي · Groq + Vercel + كتب أصلية
              </footer>
            </div>
          </div>
        </PatientProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Cairo, Inter } from "next/font/google";
import "@/styles/globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { JsonLd } from "@/components/seo/JsonLd";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://makhzany.com";

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "مخزني | نظام إدارة المخازن والمستودعات السحابي المتكامل",
    template: "%s | مخزني - Makhzany ERP",
  },
  description: "نظام مخزني المتطور لإدارة المستودعات والمخازن وسلاسل الإمداد. تتبع كارت الصنف، حركات الوارد والمنصرف، إدارة المشتريات والمبيعات، وتقارير الأرباح والحد الأدنى للمخزون بدقة وسرعة فائقة.",
  applicationName: "مخزني - Makhzany",
  authors: [{ name: "Makhzany ERP Team", url: baseUrl }],
  generator: "Next.js",
  keywords: [
    "إدارة مخازن",
    "برنامج مستودعات",
    "كارت صنف",
    "جرد مخزني",
    "أذون صرف وإضافة",
    "إدارة سلاسل الإمداد",
    "برنامج محاسبة ومخازن",
    "Inventory Management System",
    "Warehouse Management Software",
    "Stock Control Cloud App",
    "Makhzany",
  ],
  creator: "Makhzany ERP",
  publisher: "Makhzany ERP",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
    languages: {
      "ar": "/",
      "en": "/?lang=en",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    alternateLocale: ["en_US"],
    url: baseUrl,
    siteName: "مخزني - Makhzany ERP",
    title: "مخزني | النظام السحابي الرائد لإدارة المخازن والمستودعات",
    description: "أقوى وأسهل نظام لإدارة المخزون، الحركات، الموردين والعملاء، مع تقارير مالية وجرد فوري بنقرة زر.",
  },
  twitter: {
    card: "summary_large_image",
    title: "مخزني | نظام إدارة المخازن والمستودعات السحابي",
    description: "راقب مخزونك وتحكم في حركات الوارد والصادر بأعلى درجات الدقة والأمان.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "Business & Productivity Software",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="dark" className={`${cairo.variable} ${inter.variable}`}>
      <head>
        <JsonLd />
      </head>
      <body>
        <div className="bg-grid" />
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}

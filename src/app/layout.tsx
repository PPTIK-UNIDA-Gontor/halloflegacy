import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FeedbackProvider } from "@/components/feedback/FeedbackProvider";
import "./globals.css";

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
    default: "Hall of Legacy - Teknik Informatika",
    template: "%s | Hall of Legacy",
  },
  description:
    "Ruang apresiasi karya, teknologi, dan perjalanan inovasi Program Studi Teknik Informatika.",
  keywords: [
    "IT Profile",
    "Hall of Legacy",
    "Arsitektur Teknologi Informasi",
    "Zero Trust",
    "Cloud Sovereign",
    "AI Inference",
    "Enterprise Software Engineering",
  ],
  authors: [{ name: "Hall of Legacy Architectural Board" }],
  openGraph: {
    images: [
      {
        url: "/og.webp",
        width: 1200,
        height: 630,
        alt: "Hall of Legacy - Teknik Informatika",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/schabo" />
      </head>
      <body id="top" className="min-h-full flex flex-col">
        <FeedbackProvider>
          <Navbar />
          <main className="flex-1 overflow-x-hidden">{children}</main>
          <Footer />
        </FeedbackProvider>
      </body>
    </html>
  );
}

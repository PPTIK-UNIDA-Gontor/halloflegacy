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

function resolveMetadataBase(): URL {
  const raw =
    process.env.BETTER_AUTH_URL?.trim() ||
    "https://halloflegacy.unida.gontor.ac.id";
  try {
    return new URL(raw);
  } catch {
    return new URL("https://halloflegacy.unida.gontor.ac.id");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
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
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Hall of Legacy",
    title: "Hall of Legacy - Teknik Informatika",
    description:
      "Ruang apresiasi karya, teknologi, dan perjalanan inovasi Program Studi Teknik Informatika.",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Hall of Legacy - Teknik Informatika",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hall of Legacy - Teknik Informatika",
    description:
      "Ruang apresiasi karya, teknologi, dan perjalanan inovasi Program Studi Teknik Informatika.",
    images: ["/og.jpg"],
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
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `html[data-preloader="pending"]{overflow:hidden}html[data-preloader="pending"] body::before{content:"";position:fixed;inset:0;z-index:9998;background:#262626;pointer-events:none}`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(window.location.pathname==="/"&&window.sessionStorage.getItem("homePreloaderSeen")!=="true"){document.documentElement.dataset.preloader="pending";}}catch(e){}`,
          }}
        />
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

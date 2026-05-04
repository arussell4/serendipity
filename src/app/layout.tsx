import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Serendipity — AI Career Intelligence",
    template: "%s | Serendipity",
  },
  description:
    "The AI career agent that doesn't just find opportunities — it acts on them. Autonomous job applications, career exploration, and expert coaching, all in one platform.",
  keywords: [
    "AI career coach",
    "automated job applications",
    "career intelligence",
    "resume optimization",
    "ATS optimization",
    "job search automation",
  ],
  authors: [{ name: "Serendipity" }],
  creator: "Serendipity",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "Serendipity",
    title: "Serendipity — AI Career Intelligence",
    description:
      "The AI career agent that doesn't just find opportunities — it acts on them.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Serendipity — AI Career Intelligence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Serendipity — AI Career Intelligence",
    description:
      "The AI career agent that doesn't just find opportunities — it acts on them.",
    images: ["/og-image.png"],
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
        <body className="antialiased">{children}</body>
      </html>
    </ClerkProvider>
  );
}

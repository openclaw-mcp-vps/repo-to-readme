import type { Metadata, Viewport } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";

import "@/app/globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-family",
  display: "swap"
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"]
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Repo-to-README | Generate Production-Ready READMEs in 60 Seconds",
    template: "%s | Repo-to-README"
  },
  description:
    "Paste any GitHub URL and get a complete README with quickstart, install, API reference, examples, and badges.",
  keywords: [
    "README generator",
    "GitHub README",
    "developer docs",
    "AI documentation",
    "repo-to-readme"
  ],
  openGraph: {
    type: "website",
    title: "Repo-to-README — paste any GitHub URL, get a perfect README in 60 seconds",
    description:
      "Skip docs setup. Pay once, generate an accurate README with install steps, examples, and API docs.",
    url: siteUrl,
    siteName: "Repo-to-README"
  },
  twitter: {
    card: "summary_large_image",
    title: "Repo-to-README",
    description:
      "Paste any GitHub URL and ship a polished README in minutes, not hours."
  },
  robots: {
    index: true,
    follow: true
  },
  alternates: {
    canonical: "/"
  }
};

export const viewport: Viewport = {
  themeColor: "#0d1117",
  colorScheme: "dark"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <body className={`${spaceGrotesk.variable} ${plexMono.variable} antialiased`}>{children}</body>
    </html>
  );
}

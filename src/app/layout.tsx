import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const siteTitle = "Repo-to-README";
const siteDescription =
  "Paste any GitHub URL and get a production-ready README with quickstart, installation, API docs, examples, and badges.";

export const metadata: Metadata = {
  metadataBase: new URL("https://repo-to-readme.app"),
  title: {
    default: `${siteTitle} - Generate Better Docs in 60 Seconds`,
    template: `%s | ${siteTitle}`,
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    title: `${siteTitle} — paste any GitHub URL, get a perfect README in 60 seconds`,
    description: siteDescription,
    siteName: siteTitle,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteTitle} — AI README Generator`,
    description: siteDescription,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark h-full ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-full bg-[#0d1117] font-sans text-[#e6edf3] antialiased">{children}</body>
    </html>
  );
}

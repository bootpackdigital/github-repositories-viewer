import "./globals.css";
import type { Metadata } from "next";
import { JetBrains_Mono, Public_Sans } from "next/font/google";
import Script from "next/script";
import { AppShell } from "./components/AppShell";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GitHub Repositories Viewer",
  description:
    "Inspect repositories, collaborators, open pull requests, and multi-repo activity dashboards in one workspace.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${publicSans.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans">
        <AppShell>{children}</AppShell>
        <Script
          src="https://easycustomerfeedback.com/widget/1a27246abc4b4c6db760097e784c9558/embed"
          data-label="Send feedback"
          data-position="right"
          data-color="#005D8F"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

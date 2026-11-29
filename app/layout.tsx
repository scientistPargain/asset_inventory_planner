import type { Metadata } from "next";
import { DM_Sans, Fraunces, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Nav } from "@/components/nav";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Asset Inventory Planner",
  description:
    "Prioritize substation asset maintenance and replacement with transparent reasoning.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>
          <Suspense fallback={<div className="h-[61px] border-b border-border/70 bg-card/80 print:hidden" />}>
            <Nav />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Toaster richColors />
          <footer className="border-t border-border/70 py-4 text-center text-xs text-muted-foreground print:hidden">
            Demo data for planning decisions. Scoring is transparent and assumption-based — verify before field action.
          </footer>
        </Providers>
      </body>
    </html>
  );
}

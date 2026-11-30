import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { ShellProvider } from "@/components/shell-context";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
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
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-100/80 text-foreground">
        <Providers>
          <ShellProvider>
            <Suspense fallback={<div className="min-h-screen bg-slate-100/80" />}>
              <AppShell>{children}</AppShell>
            </Suspense>
          </ShellProvider>
          <Toaster richColors />
        </Providers>
      </body>
    </html>
  );
}

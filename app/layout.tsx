import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/theme/MotionProvider";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], display: "swap", variable: "--font-sans" });
/**
 * Headlines: Bricolage Grotesque (SIL OFL, licence in ./fonts/OFL.txt), cut to what the site uses:
 * optical size 48, width 88%, weights 600-700, Latin and Latin Extended-A plus punctuation and ₹.
 * The full Google Fonts files cost a phone about 180 KiB; this one is 36 KiB. To rebuild it, pin
 * those axes on the variable TTF with fontTools' varLib.instancer, then subset to woff2 (keep tnum).
 */
const display = localFont({
  src: "./fonts/bricolage-display.woff2",
  weight: "600 700",
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "ScopeGuard - Eliminate Scope Creep",
  description:
    "Protect project budgets, track change orders, and capture client approvals seamlessly.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0C0C0D" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-theme is set by the inline script before React loads.
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

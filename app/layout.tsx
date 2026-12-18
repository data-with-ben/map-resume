import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Figtree } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Bagel Fat One is a Korean typeface, so 서울 and Worcester get the same letters.
const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Ben Sadick, mapped",
  description:
    "A résumé you can fly through: Worcester, Seoul, Albany, and the licensed dispensaries that opened across New York along the way.",
};

export const viewport: Viewport = { themeColor: "#7fd3f0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

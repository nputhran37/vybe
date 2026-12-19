import type { Metadata, Viewport } from "next";
import { Fraunces, Space_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VYBE · Wear your frequency",
  description:
    "A capsule-wardrobe shopping flow designed like a tailor's fitting-room ledger. Shop by colour palette, build outfits intelligently, and check out with ease.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f1ed",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-cream text-ink font-serif overflow-x-clip">
        {children}
      </body>
    </html>
  );
}

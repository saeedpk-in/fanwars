import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { seedDatabase } from "@/lib/seed";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "FanWars - India's World Cup Prediction Arena",
  description: "Predict match outcomes, debate team performances, earn points, and represent your favorite state/team during the FIFA World Cup 2026.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Self-seed the database if it is empty
  try {
    await seedDatabase();
  } catch (error) {
    console.error("Database seeding failed:", error);
  }

  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${inter.variable} ${outfit.variable} antialiased bg-zinc-950 text-zinc-100 min-h-screen flex flex-col font-sans`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

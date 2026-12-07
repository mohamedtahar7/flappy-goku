import type { Metadata } from "next";
import { Bangers } from "next/font/google";
import "./globals.css";

const dragonFont = Bangers({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dragon",
});

export const metadata: Metadata = {
  title: "Flappy Shenron",
  description: "A 2D arcade game built with Next.js and pure CSS",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={dragonFont.variable}>
      <body>{children}</body>
    </html>
  );
}

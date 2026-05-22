import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Coding Quest | Fun & Interactive Programming for Kids",
  description: "An interactive, playful puzzle adventure for kids aged 8-10 to learn coding logic, sequencing, loops, and problem-solving through play.",
  keywords: "coding for kids, learn programming, logical thinking, kids coding game, educational game, scratch for kids",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>{children}</body>
    </html>
  );
}


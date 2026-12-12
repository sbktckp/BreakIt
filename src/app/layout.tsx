import type { Metadata } from "next";
import { Geist, Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  metadataBase: new URL("https://breakit.examlytics.in"),
  title: "BreakIt | We test your tests",
  description:
    "Adversarial test design for competitive programming: find the wrong solutions your test data lets through.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${geist.variable}`}>
      <body>{children}</body>
    </html>
  );
}

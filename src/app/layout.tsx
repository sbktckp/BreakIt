import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BreakIt",
  description: "We test your tests, before contestants do.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

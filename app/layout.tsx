import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "sagents",
  description: "A clean, minimal, modern split interface.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

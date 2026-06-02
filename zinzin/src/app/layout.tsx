import type { Metadata, Viewport } from "next";
import { fontCondensed, fontDisplay, fontTypewriter } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zinzin — online zine creator",
  description: "Create and share gritty photocopied zines on your phone.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontTypewriter.variable} ${fontCondensed.variable} ${fontDisplay.variable} h-full`}
    >
      <body className="min-h-full bg-[#e8e4dc] text-stone-900 antialiased">{children}</body>
    </html>
  );
}

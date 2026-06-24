import type { Metadata } from "next";
import "./globals.css";
import DirectionDetector from "@/components/DirectionDetector";

export const metadata: Metadata = {
  title: "PackPal — Smart Packing Lists",
  description: "Pack smarter with AI-powered packing lists, group trips, and borrow features",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <DirectionDetector />
        {children}
      </body>
    </html>
  );
}

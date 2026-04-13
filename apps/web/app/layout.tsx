import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Caveat, Noto_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { designCssVariablesText } from "@ka/design";
import "./globals.css";

const displayFont = Noto_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "600", "700"]
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"]
});

const handwritingFont = Caveat({
  subsets: ["latin"],
  variable: "--font-handwriting",
  weight: ["500", "700"]
});

export const metadata: Metadata = {
  title: "K&A",
  description: "A desktop-first romantic shared memory wall for couples."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${displayFont.variable} ${bodyFont.variable} ${handwritingFont.variable}`}
      >
        <style>{designCssVariablesText}</style>
        {children}
      </body>
    </html>
  );
}

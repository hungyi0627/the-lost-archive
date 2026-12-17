import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import { Cormorant_Garamond, Space_Mono, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-noto-tc",
});

export const metadata: Metadata = {
  title: "THE LOST ARCHIVE",
  description: "NOTHING EXISTS UNTIL YOU INTERACT.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${spaceMono.variable} ${notoSansTC.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#0C0907] text-[#EFE3D0] antialiased overflow-hidden selection:bg-[#C87A3B] selection:text-[#EFE3D0]"
      >
        {children}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  );
}
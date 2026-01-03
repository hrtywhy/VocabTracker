import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VocabTracker Bank - IELTS Mastery",
  description: "Advanced vocabulary tracking for IELTS Academic",
};

import Script from "next/script";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} ${playfair.variable} antialiased min-h-screen bg-neutral-50 text-slate-900`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
        <Script src="https://js.puter.com/v2/" />
      </body>
    </html>
  );
}

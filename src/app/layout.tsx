import type { Metadata } from "next";
// Poppins, self-hosted (no request to Google Fonts at build or run time).
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/400-italic.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import { PwaRegister } from "@/components/pwa-register";
import { ErrorReporter } from "@/components/error-reporter";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "VocabTracker | Learn, remember, use words",
  description: "Save English words, review them a little every day, and practise for IELTS with AI feedback. Free to start.",
  openGraph: {
    type: "website",
    siteName: "VocabTracker",
    title: "VocabTracker | Learn English words, keep them for good",
    description: "Save words, review daily, and practise IELTS Reading, Listening, Writing and Speaking with AI feedback.",
    images: [{ url: "/logo-source.png", width: 2048, height: 2048, alt: "VocabTracker owl mascot" }],
  },
  twitter: { card: "summary", images: ["/logo-source.png"] },
  applicationName: "VocabTracker",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "VocabTracker",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport = {
  themeColor: "#4f46e5",
};



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="font-sans antialiased min-h-screen bg-background text-foreground"
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <PwaRegister />
            <ErrorReporter />
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

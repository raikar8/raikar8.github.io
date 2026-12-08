import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "next-themes";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoatCounterRoutes } from "@/components/analytics/GoatCounterRoutes";
import { SignalCanvas } from "@/components/background/SignalCanvas";
import { analyticsConfig, siteConfig } from "@/lib/constants";
import "katex/dist/katex.min.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author }],
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${sourceSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen font-serif antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <div className="space-sky" aria-hidden="true">
            <div className="nebula" />
            <div className="stars" />
          </div>
          <SignalCanvas />
          <div className="glass-overlay" />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
        {analyticsConfig.goatcounterCode && (
          // GoatCounter: cookieless, aggregate-only page counts (path, referrer,
          // country, browser). Switched on by setting analyticsConfig.goatcounterCode.
          <>
            <Script
              data-goatcounter={`https://${analyticsConfig.goatcounterCode}.goatcounter.com/count`}
              src="https://gc.zgo.at/count.js"
              strategy="afterInteractive"
            />
            <GoatCounterRoutes />
          </>
        )}
      </body>
    </html>
  );
}

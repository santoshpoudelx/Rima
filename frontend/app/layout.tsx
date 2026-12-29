import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const description = "Some things shout to be noticed. We would rather be remembered.";
const socialImage = "/logo-transparent-1024.png";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Rima all in one tools for your business",
    template: "%s | Rima",
  },
  description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Rima",
    locale: "en_NP",
    title: "Rima all in one tools for your business",
    description,
    images: [{ url: socialImage, width: 1024, height: 1024, alt: "Rima" }],
  },
  twitter: {
    card: "summary",
    images: [socialImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="scroll-smooth [scrollbar-width:none] [-webkit-text-size-adjust:100%] [text-size-adjust:100%]">
      <body className="m-0 min-h-screen bg-[var(--bg)] text-[var(--ink)] font-[system-ui,sans-serif] text-[17px] leading-[1.5] [-webkit-tap-highlight-color:transparent]">
        <noscript>
          <style>{`#veil{display:none}.site.opening #logo{position:static;width:100%;height:100%}.site.closed nav,.site.closed .hero>*,.site.closed h1 .w{opacity:1;transform:none;filter:none}.rise{opacity:1;transform:none}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}

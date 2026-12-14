import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const description = "Some things shout to be noticed. We would rather be remembered.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://rima.com.np"),
  alternates: {
    canonical: "/",
  },
  title: "Rima",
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
    title: "Rima · Grace with a voice",
    description,
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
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

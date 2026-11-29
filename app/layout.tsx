import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { worldCss } from "@/lib/worlds";
import { site } from "@/content/site";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { WorldTransition } from "@/components/layout/WorldTransition";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: ["ProCUP 2027", "hackathon Karachi", "AI hackathon Pakistan", "competitive programming Pakistan", "fintech competition", "MAJU", "MAJU CodeCraft", "students Pakistan"],
  authors: [{ name: "MAJU CodeCraft" }],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_PK",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/procup-trophy.svg" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#15110E",
  width: "device-width",
  initialScale: 1,
};

// Sets the world before first paint so nav/footer colours match the page.
const worldScript = `(function(){try{var p=location.pathname,w='obsidian';if(p.indexOf('/build-karo')===0)w='builder';else if(p.indexOf('/logic-lagao')===0)w='netherite';else if(p.indexOf('/finovate')===0)w='overworld';else if(p.indexOf('/gg-night')===0)w='ggnight';document.documentElement.setAttribute('data-world',w);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-world="obsidian" className={fontVars} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: worldCss() }} />
        <script dangerouslySetInnerHTML={{ __html: worldScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Nav />
        <SmoothScroll />
        <WorldTransition />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

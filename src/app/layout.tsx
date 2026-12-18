import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { brand } from "@/config/brand";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SizeGuide } from "@/components/product/SizeGuide";
import { QuickBuy } from "@/components/product/QuickBuy";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${brand.name} — ${brand.studio}`, template: `%s · ${brand.name}` },
  description: brand.description,
  openGraph: { title: `${brand.name} — ${brand.tagline}`, description: brand.heroCopy, images: ["/images/posters/jacket-start.webp"] },
};

export const viewport: Viewport = {
  themeColor: brand.palette.bone,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${geist.variable} ${geistMono.variable} ${instrument.variable} antialiased`}>
      <body className="min-h-dvh bg-bone text-carbon">
        <a
          href="#main"
          className="label sr-only z-[100] bg-carbon px-4 py-3 text-bone focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar al contenido
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <CartDrawer />
        <SizeGuide />
        <QuickBuy />
      </body>
    </html>
  );
}

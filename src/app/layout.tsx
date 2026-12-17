import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { FloatingCartBar } from "@/components/layout/FloatingCartBar";
import { QuickAddSheet } from "@/components/product/QuickAddSheet";
import { InstantSearchModal } from "@/components/layout/InstantSearchModal";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "doilyco — doilyco home & doilyco daily",
  description:
    "Mobile-first shopping on doilyco home for chef-grade kitchen utensils, with doilyco daily coming soon.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/logos/doilyco-main-full.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "doilyco",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#1D2A49",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        <MobileHeader />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingCartBar />
        <BottomNavBar />
        <QuickAddSheet />
        <InstantSearchModal />
      </body>
    </html>
  );
}

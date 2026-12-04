import type { Metadata } from "next";
import Header from "@/components/lr-shell/Header";
import Footer from "@/components/lr-shell/Footer";
import MobileFooter from "@/components/lr-shell/MobileFooter";
import LrFx from "@/components/lr/LrFx";
import TopBtn from "@/components/lr/TopBtn";
import "../lr.css";
import "./lenis.css";
import "./logo.css";
import "./header.css";
import { Suspense } from "react";
import SiteOnly from "@/components/SiteOnly";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  // Inherit from root layout
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="lr">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <MobileFooter />
      <TopBtn />
      <LrFx />
      <Suspense fallback={null}><SiteOnly><SmoothScroll /></SiteOnly></Suspense>
    </div>
  );
}

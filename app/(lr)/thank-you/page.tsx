import type { Metadata } from "next";
import Image from "next/image";
import Btn from "@/components/lr/Btn";

export const metadata: Metadata = {
  title: "Thank You",
  alternates: { canonical: "https://www.thelotusroots.co.uk/thank-you" },
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <section className="hero" aria-labelledby="ty-title">
      <div className="stage">
        <div className="slides" aria-hidden="true">
          <div className="slide-bg"><Image src="/images/lr/towers.webp" alt="" fill priority sizes="100vw" /></div>
        </div>
        <div className="hero-body">
          <div className="copy">
            <div>
              <span className="eyebrow">Message sent</span>
              <h1 className="title" id="ty-title">Thank You for <em>Getting in Touch</em></h1>
              <p className="lead">Your message has been sent and our team will be in touch shortly.</p>
            </div>
          </div>
          <div className="actions">
            <Btn href="/">Back to Home</Btn>
            <Btn href="/projects" variant="light">View Our Work</Btn>
          </div>
        </div>
      </div>
    </section>
  );
}

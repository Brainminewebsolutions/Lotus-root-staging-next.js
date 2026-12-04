import type { Metadata } from "next";
import Image from "next/image";
import Btn from "@/components/lr/Btn";
import ContactBlock from "@/components/lr/Contact";
import { Strip } from "@/components/lr/HomeSections";
import "./contact.css";

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Lotus Roots Technologies. We\'re here to help transform your AEC business with digital solutions. Contact us for web development, cybersecurity, AI services, and more.',
  keywords: ['contact', 'AEC technology', 'digital transformation', 'web development', 'cybersecurity', 'UK'],
  openGraph: {
    title: 'Contact Us',
    description: 'Ready to transform your AEC business? Get in touch with our experts and discover how we can help you achieve your goals.',
    url: 'https://thelotusroots.co.uk/contact',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us',
    description: 'Ready to transform your AEC business? Get in touch with our experts and discover how we can help you achieve your goals.',
  },
  alternates: {
    canonical: 'https://www.thelotusroots.co.uk/contact',
  },
};

export default function ContactPage() {
  return (
    <>
      <section className="hero ct-hero" aria-labelledby="ct-title">
        <div className="stage">
          <div className="slides" aria-hidden="true">
            <div className="slide-bg"><Image src="/images/lr/team.webp" alt="" fill priority sizes="100vw" /></div>
          </div>
          <div className="hero-body">
            <div className="copy">
              <div>
                <span className="eyebrow">Contact us</span>
                <h1 className="title" id="ct-title">Let&apos;s Build Something <em>Extraordinary</em></h1>
                <p className="lead">Ready to transform your AEC business? Get in touch with our experts and discover how we can help you achieve your goals.</p>
              </div>
            </div>
            <div className="actions">
              <Btn href="#form">Send a Message</Btn>
              <Btn href="tel:+442038703808" variant="light">Call +44 2038703808</Btn>
            </div>
          </div>
          <div className="feature glass">
            <span className="eyebrow">Our offices</span>
            <strong>London and India</strong>
          </div>
        </div>
      </section>
      <Strip />
      <ContactBlock title="Tell Us About Your Project" eyebrow="Enquiry" lead="We're here to help you navigate the digital transformation of your AEC business." />
    </>
  );
}

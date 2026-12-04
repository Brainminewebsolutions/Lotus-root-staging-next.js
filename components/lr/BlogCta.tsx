import Image from "next/image";
import Btn from "./Btn";

/** Closing call to action shared by the blog listing and article pages. */
export default function BlogCta() {
  return (
    <section className="cta" aria-labelledby="blog-cta">
      <div className="cta-in">
        <span className="cimg"><Image src="/images/lr/cranes.webp" alt="" fill sizes="100vw" data-parallax /></span>
        <div>
          <h2 id="blog-cta" data-split>Have a project in mind?</h2>
          <p>Talk to our team about BIM, CAD and digital engineering support for your next project.</p>
          <div className="actions">
            <Btn href="/contact" variant="accent">Talk to Our Experts</Btn>
            <Btn href="/projects" variant="light">View Our Work</Btn>
          </div>
        </div>
      </div>
    </section>
  );
}

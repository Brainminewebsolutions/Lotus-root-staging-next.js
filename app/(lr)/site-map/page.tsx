import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getPublishedPostsPage } from "@/lib/posts";
import "./sitemap.css";

export const metadata: Metadata = {
  title: "Sitemap",
  description: "Every page on the Lotus Roots Technologies website: services, products, insights and company pages.",
  alternates: { canonical: "https://www.thelotusroots.co.uk/site-map" },
};

type Group = { label?: string; links: string[][] };
type SectionData = { title: string; href?: string; articles?: boolean; groups: Group[] };

const SECTIONS: SectionData[] = [
  {
    "title": "Services",
    "groups": [
      {
        "label": "Capabilities",
        "links": [
          [
            "Technology Development",
            "/technology-development"
          ],
          [
            "Digital Engineering",
            "/digital-engineering"
          ],
          [
            "Digital Business",
            "/digital-business"
          ],
          [
            "Digital Security",
            "/digital-security"
          ],
          [
            "Talent & Capability Building",
            "/talent-capability-building"
          ],
          [
            "Web Development",
            "/web-development"
          ]
        ]
      },
      {
        "label": "Digital engineering",
        "links": [
          [
            "CAD Services",
            "/digital-engineering/cad-services"
          ],
          [
            "CAD Automation",
            "/digital-engineering/cad-automation"
          ],
          [
            "PDM & PLM",
            "/digital-engineering/pdm-plm"
          ],
          [
            "Custom Training & Support",
            "/digital-engineering/custom-training-support"
          ]
        ]
      },
      {
        "label": "BIM services",
        "links": [
          [
            "BIM Services",
            "/bim-services"
          ],
          [
            "Building Information Modeling Services",
            "/building-information-modeling-services"
          ],
          [
            "BIM Services UK",
            "/bim-services-uk"
          ],
          [
            "BIM Services London",
            "/bim-services-london"
          ],
          [
            "Scan to BIM UK",
            "/scan-to-bim-uk"
          ],
          [
            "BIM Coordination & Clash Detection",
            "/bim-coordination-clash-detection"
          ],
          [
            "MEP BIM Modeling",
            "/mep-bim-modeling-services"
          ],
          [
            "HVAC BIM Modeling & Coordination",
            "/hvac-bim-modeling-coordination"
          ],
          [
            "HVAC Duct Shop Drawings",
            "/hvac-duct-shop-drawings"
          ],
          [
            "Electrical BIM Modeling",
            "/electrical-bim-modeling"
          ],
          [
            "Plumbing BIM Modeling",
            "/plumbing-bim-modeling-services"
          ],
          [
            "Data Centre BIM Consultant",
            "/data-centre-bim-consultant"
          ],
          [
            "BIM Fire Safety",
            "/bim-fire-safety-services"
          ],
          [
            "MEP Drawings & CAD",
            "/mep-drawings-cad-services"
          ],
          [
            "Architectural Design",
            "/architectural-design-services"
          ]
        ]
      },
      {
        "label": "SEO & local services",
        "links": [
          [
            "SEO Services Manchester",
            "/seo-services-manchester"
          ],
          [
            "SEO Services Liverpool",
            "/seo-services-liverpool"
          ],
          [
            "SEO Services Glasgow",
            "/seo-services-glasgow"
          ],
          [
            "CAD Services London",
            "/cad-services-london"
          ]
        ]
      }
    ]
  },
  {
    "title": "Products",
    "groups": [
      {
        "links": [
          [
            "FenestraOne",
            "/product/fenestraone"
          ],
          [
            "Door Configurator",
            "/door-configurator"
          ]
        ]
      }
    ]
  },
  {
    "title": "Insights",
    "href": "/blog",
    "groups": [
      {
        "links": [
          [
            "BIM Services Guide",
            "/why-bim-services-revolutionizing-modern-construction"
          ]
        ]
      }
    ],
    "articles": true
  },
  {
    "title": "About us",
    "groups": [
      {
        "links": [
          [
            "Who we are",
            "/#about"
          ],
          [
            "What we do",
            "/#services"
          ],
          [
            "Our work",
            "/projects"
          ],
          [
            "Contact",
            "/contact"
          ]
        ]
      }
    ]
  }
];

function Links({ label, links }: Group) {
  return (
    <div className="smap-group">
      {label && <h3>{label}</h3>}
      <ul>
        {links.map(([name, href]) => (
          <li key={href}><Link href={href}>{name}</Link></li>
        ))}
      </ul>
    </div>
  );
}

/** Published blog posts. Renders nothing if there are none or the database is unreachable. */
async function Articles() {
  await connection();
  let links: string[][] = [];
  try {
    links = (await getPublishedPostsPage(1, 200)).posts.map((p) => [p.title, `/blog/${p.slug}`]);
  } catch (err) {
    console.error("[sitemap] could not load posts", err);
  }
  return links.length ? <Links label="Blog articles" links={links} /> : null;
}

export default function SitemapPage() {
  return (
    <section className="smap" aria-labelledby="smap-title">
      <div className="wrap">
        <span className="eyebrow">Support</span>
        <h1 id="smap-title">Sitemap</h1>
        <p className="smap-home"><Link href="/">Homepage</Link></p>
        {SECTIONS.map((s) => (
          <div className="smap-section" key={s.title}>
            <h2>{s.href ? <Link href={s.href}>{s.title}</Link> : s.title}</h2>
            <div className="smap-body">
              {s.groups.map((g, i) => <Links key={g.label ?? i} {...g} />)}
              {s.articles && <Suspense fallback={null}><Articles /></Suspense>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

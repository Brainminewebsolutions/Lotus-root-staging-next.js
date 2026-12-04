import { MetadataRoute } from "next";
import { projects, projectSlug } from "@/data/projectsData";

const BASE_URL = "https://www.thelotusroots.co.uk";

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date().toISOString();

  // Main pages
  const mainPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/careers`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/digital-security`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/web-development`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/technology-development`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/digital-business`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/digital-engineering`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/talent-capability-building`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/projects`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/product/fenestraone`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/building-information-modeling-services`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  // Digital Engineering sub-pages
  const digitalEngineeringPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/digital-engineering/cad-services`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/digital-engineering/cad-automation`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/digital-engineering/pdm-plm`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/digital-engineering/custom-training-support`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  // Standalone pages (not included in main navigation but still indexed)
  const standalonePages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/door-configurator`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // SEO Service & Blog pages
  const seoServicePages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/seo-services-manchester`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/seo-services-liverpool`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/seo-services-glasgow`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/cad-services-london`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/why-bim-services-revolutionizing-modern-construction`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  // BIM landing pages
  const bimPages: MetadataRoute.Sitemap = [
    "bim-services-uk",
    "scan-to-bim-uk",
    "bim-coordination-clash-detection",
    "bim-services-london",
  ].map((slug) => ({
    url: `${BASE_URL}/${slug}`,
    lastModified: currentDate,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // Pages added with the new design, and the project detail pages
  const newPages: MetadataRoute.Sitemap = [
    "mep-bim-modeling-services",
    "hvac-bim-modeling-coordination",
    "electrical-bim-modeling",
    "plumbing-bim-modeling-services",
    "data-centre-bim-consultant",
    "bim-fire-safety-services",
    "hvac-duct-shop-drawings",
    "mep-drawings-cad-services",
    "bim-services",
    "architectural-design-services",
    "site-map",
    ...projects.map((p) => `projects/${projectSlug(p)}`),
  ].map((path) => ({
    url: `${BASE_URL}/${path}`,
    lastModified: currentDate,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...mainPages, ...digitalEngineeringPages, ...standalonePages, ...seoServicePages, ...bimPages, ...newPages];
}

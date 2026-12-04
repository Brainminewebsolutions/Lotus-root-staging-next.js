/* Header menu content. `plain` marks pages served by a route handler (not the app router),
   which need a normal <a> instead of next/link. */
export type NavItem = { title: string; desc: string; href: string; plain?: boolean };

export const INDUSTRIES: NavItem[] = [
  { title: 'Architecture, Engineering & Construction (AEC)', desc: 'BIM, MEP/structural and digital twins', href: '/digital-engineering' },
  { title: 'Healthcare', desc: 'Clinical governance and CQC/HIPAA readiness', href: '/healthcare', plain: true },
  { title: 'Fenestration', desc: 'Facade detailing and ERP-to-CAD automation', href: '/product/fenestraone' },
  { title: 'Digital Media', desc: 'Brand identity, digital platforms and growth', href: '/digital-business' },
  { title: 'Talent & Capability Building', desc: 'Capability centres, academies and managed teams', href: '/talent-capability-building' },
];

export const SERVICES: NavItem[] = [
  { title: 'Digital Engineering (BIM, MEP & CAD)', desc: 'BIM, MEP, structural modeling & digital twins', href: '/digital-engineering' },
  { title: 'Technology, Cloud & AI', desc: 'Applied AI, enterprise platforms & cloud modernization', href: '/technology-development' },
  { title: 'Strategic Identity & Experience Design', desc: 'Enterprise brand architecture & digital experience systems', href: '/digital-business' },
  { title: 'Omnichannel Growth & Activation', desc: 'Enterprise ABM, technical search & executive content', href: '/digital-business' },
  { title: 'Revenue Operations & Demand Generation', desc: 'RevOps architecture, CRM governance & pipeline velocity', href: '/digital-business' },
  { title: 'Security, Compliance & Governance', desc: 'ISO 27001, CQC/HIPAA compliance & risk assurance', href: '/digital-security' },
  { title: 'Managed Operations & Capability Building', desc: 'Global Capability Centers, hybrid pods & managed services', href: '/talent-capability-building' },
];

export const PLATFORMS: (NavItem & { tag: string })[] = [
  { title: 'CuraOne', tag: 'Healthcare Compliance & Multi-Site Practice Management', desc: 'Audit-ready governance across every clinic, clinician, and regulation.', href: '/curaone', plain: true },
  { title: 'Design One', tag: 'Digital Design, BIM & Spatial Engineering Accelerator', desc: 'Automated BIM quality assurance, model governance, and package velocity.', href: '/digital-engineering/cad-automation' },
  { title: 'FenestrationOne', tag: 'Facade & Fenestration Detailing, Modeling & Workflow Platform', desc: 'From architectural window schedule to CNC fabrication release, unified.', href: '/product/fenestraone' },
  { title: 'ManageOne', tag: 'Lifestyle Operations, Governance & Workforce Management Suite', desc: 'Operational clarity across distributed teams, SLAs, and multi-site assets.', href: '/contact' },
];

export const COMPANY: NavItem[] = [
  { title: 'Company Overview & Mission', desc: 'Our multidisciplinary model uniting advisory, BIM engineering, software, and talent.', href: '/#about' },
  { title: 'Global Footprint (UK · US · Middle East · India)', desc: 'Synchronized onshore strategy paired with 24/7 India technical delivery hubs.', href: '/#about' },
  { title: 'Executive Leadership', desc: 'Practice leads and managing directors across our four operating theaters.', href: '/#about' },
  { title: 'Alliances & Governance', desc: 'Autodesk, Azure, AWS, ISO 27001, ISO 19650, and CQC/HIPAA frameworks.', href: '/#about' },
];

export const REGIONS = ['Global', 'UK', 'USA', 'Middle East', 'India'];

export const CAREERS_HREF = '/careers';

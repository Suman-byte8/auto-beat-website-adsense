import { Link } from "react-router-dom";
import siteConfig from "../config/siteConfig";
import { sections, categoriesOfSection, standaloneCategories } from "../config/taxonomy";
import { FacebookIcon, InstagramIcon, MailIcon } from "./Icons";

const companyLinks = [
  { label: "About Us", path: "/about" },
  { label: "Contact Us", path: "/contact" },
  { label: "Write for Us", path: "/write-for-us" },
  { label: "Advertise", path: "/advertise" },
  { label: "Editorial Policy", path: "/editorial-policy" },
];

const legalLinks = [
  { label: "Privacy Policy", path: "/privacy-policy" },
  { label: "Terms of Service", path: "/terms-of-service" },
  { label: "Disclaimer", path: "/disclaimer" },
  { label: "Cookie Policy", path: "/cookie-policy" },
  { label: "Image Credits", path: "/image-credits" },
];

function Column({ title, links }) {
  return (
    <div>
      <h3 className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white">{title}</h3>
      <ul className="mt-5 space-y-3">
        {links.map((l) => (
          <li key={l.path}>
            <Link to={l.path} className="text-sm text-ink-300 transition-colors hover:text-white">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const columns = [
    ...sections.map((s) => ({
      title: s.label,
      links: [{ label: `All ${s.label}`, path: s.path }, ...categoriesOfSection(s.id).map((c) => ({ label: c.label, path: c.path }))],
    })),
    { title: "Guides", links: standaloneCategories.map((c) => ({ label: c.label, path: c.path })) },
    { title: "Company", links: companyLinks },
  ];

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-ink-300">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand-600/20 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.2fr_2.8fr]">
          <div>
            <Link to="/" aria-label={`${siteConfig.name} home`}>
              <img src={siteConfig.logo} alt={siteConfig.logoAlt} className="h-8 w-auto brightness-0 invert" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-300">{siteConfig.description}</p>
            <div className="mt-6 flex items-center gap-3">
              <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 transition-colors hover:bg-brand-600 hover:text-white">
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 transition-colors hover:bg-brand-600 hover:text-white">
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a href={`mailto:${siteConfig.contact.email}`} aria-label="Email" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 transition-colors hover:bg-brand-600 hover:text-white">
                <MailIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-5">
            {columns.map((col) => <Column key={col.title} {...col} />)}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-7 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink-400">
            &copy; {siteConfig.founded} {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {legalLinks.map((l) => (
              <li key={l.path}>
                <Link to={l.path} className="text-ink-400 transition-colors hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

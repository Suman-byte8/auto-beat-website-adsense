import { useState } from "react";
import { XBrandIcon, FacebookIcon, WhatsAppIcon, LinkedInIcon, LinkIcon, CheckIcon } from "./Icons";

export default function ShareButtons({ url, title, label = true, className = "" }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const targets = [
    { name: "WhatsApp", href: `https://api.whatsapp.com/send?text=${t}%20${u}`, Icon: WhatsAppIcon, hover: "hover:bg-[#25D366]" },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, Icon: XBrandIcon, hover: "hover:bg-black" },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FacebookIcon, hover: "hover:bg-[#1877F2]" },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: LinkedInIcon, hover: "hover:bg-[#0A66C2]" },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  const btn = "flex h-9 w-9 items-center justify-center rounded-full bg-ink-50 text-ink-700 ring-1 ring-ink-100 transition-all hover:text-white hover:ring-transparent";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {label && <span className="mr-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-400">Share</span>}
      {targets.map(({ name, href, Icon, hover }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${name}`} className={`${btn} ${hover}`}>
          <Icon className="h-4 w-4" />
        </a>
      ))}
      <button type="button" onClick={copy} aria-label="Copy link" className={`${btn} hover:bg-brand-600`}>
        {copied ? <CheckIcon className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </div>
  );
}

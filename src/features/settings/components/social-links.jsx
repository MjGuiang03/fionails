import { SOCIAL_NETWORKS } from "@/config/constants";

const ICONS = {
  facebook: (
    <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
  ),
  instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.25" />
    </>
  ),
  tiktok: (
    <path d="M16.6 2.5c.4 2.4 1.9 3.9 4.3 4.1v3.2c-1.6 0-3.1-.5-4.3-1.3v6.6a5.8 5.8 0 1 1-5.8-5.8l.9.1v3.3a2.6 2.6 0 1 0 1.7 2.4V2.5h3.2z" />
  ),
};

// Social links the nail tech saved in admin. Empty links are hidden.
export function SocialLinks({ socials = {}, className = "" }) {
  const links = SOCIAL_NETWORKS.filter(({ key }) => socials[key]);
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {links.map(({ key, label }) => (
        <li key={key}>
          <a
            href={socials[key]}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-tile px-4 text-[16px] font-medium text-ink transition-colors hover:bg-[#e8e8ed]"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
              {ICONS[key]}
            </svg>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

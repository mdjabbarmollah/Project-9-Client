// Single place for site identity, contact details and external links.
// The owner fills in the optional NEXT_PUBLIC_* values before going live.
// Empty link values are never rendered (see Footer.js), so no dead links ship.

const read = (value) => (typeof value === 'string' ? value.trim() : '');

export const siteName = read(process.env.NEXT_PUBLIC_SITE_NAME) || 'MentorLagbe';

export const siteTagline =
  read(process.env.NEXT_PUBLIC_SITE_TAGLINE) ||
  'Find verified tutors and mentorship batches for every subject, class level and budget.';

export const contact = {
  email: read(process.env.NEXT_PUBLIC_CONTACT_EMAIL) || 'mdjabbarmollah718@gmail.com',
  phone: read(process.env.NEXT_PUBLIC_CONTACT_PHONE) || '01637198172',
  location: read(process.env.NEXT_PUBLIC_CONTACT_LOCATION) || 'Dhaka, Bangladesh',
};

export const githubUrls = {
  client: read(process.env.NEXT_PUBLIC_GITHUB_CLIENT_URL),
  server: read(process.env.NEXT_PUBLIC_GITHUB_SERVER_URL),
};

// Owner's public profiles. Overridable with NEXT_PUBLIC_* variables.
// An empty value is hidden by the footer, never rendered as a dead link.
export const socials = [
  { label: 'X', href: read(process.env.NEXT_PUBLIC_SOCIAL_X) || 'https://x.com/mdjabbarmollah' },
  { label: 'Facebook', href: read(process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) || 'https://www.facebook.com/tom.hunter.77' },
  { label: 'LinkedIn', href: read(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) || 'https://www.linkedin.com/in/mdjabbarmollah/' },
  { label: 'GitHub', href: read(process.env.NEXT_PUBLIC_SOCIAL_GITHUB) || 'https://github.com/mdjabbarmollah' },
];

export const siteConfig = {
  name: siteName,
  tagline: siteTagline,
  contact,
  githubUrls,
  socials,
};

export default siteConfig;

// Single place for site identity, contact details and external links.
// The owner fills in the optional NEXT_PUBLIC_* values before going live.
// Empty link values are never rendered (see Footer.js), so no dead links ship.

const read = (value) => (typeof value === 'string' ? value.trim() : '');

export const siteName = read(process.env.NEXT_PUBLIC_SITE_NAME) || 'MentorLagbe';

export const siteTagline =
  read(process.env.NEXT_PUBLIC_SITE_TAGLINE) ||
  'Find verified tutors and mentorship batches for every subject, class level and budget.';

export const contact = {
  email: read(process.env.NEXT_PUBLIC_CONTACT_EMAIL) || 'support@mentorlagbe.com',
  phone: read(process.env.NEXT_PUBLIC_CONTACT_PHONE) || '+880 1700-000000',
  location: read(process.env.NEXT_PUBLIC_CONTACT_LOCATION) || 'Dhaka, Bangladesh',
};

export const githubUrls = {
  client: read(process.env.NEXT_PUBLIC_GITHUB_CLIENT_URL),
  server: read(process.env.NEXT_PUBLIC_GITHUB_SERVER_URL),
};

// Deliberately empty by default - the owner must supply the real profiles.
export const socials = [
  { label: 'X', href: read(process.env.NEXT_PUBLIC_SOCIAL_X) },
  { label: 'Facebook', href: read(process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) },
  { label: 'LinkedIn', href: read(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
  { label: 'GitHub', href: read(process.env.NEXT_PUBLIC_SOCIAL_GITHUB) },
];

export const siteConfig = {
  name: siteName,
  tagline: siteTagline,
  contact,
  githubUrls,
  socials,
};

export default siteConfig;

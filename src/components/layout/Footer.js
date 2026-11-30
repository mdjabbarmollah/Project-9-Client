import Link from 'next/link';
import { FaFacebookF, FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { contact, siteConfig, socials } from '@/lib/site';

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/tuitions', label: 'Browse Tuitions' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
];

// X uses the new FaXTwitter mark, never the old Twitter bird.
const iconByLabel = {
  X: FaXTwitter,
  Facebook: FaFacebookF,
  LinkedIn: FaLinkedinIn,
  GitHub: FaGithub,
};

// Only links configured in src/lib/site.js are rendered. Empty = hidden.
const visibleSocials = socials.filter((item) => item.href && iconByLabel[item.label]);

export default function Footer() {
  return (
    <footer className="premium-surface text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Logo inverse />
          <p className="max-w-xs text-sm leading-relaxed">{siteConfig.tagline}</p>
          {visibleSocials.length > 0 && (
            <div className="flex gap-3">
              {visibleSocials.map(({ label, href }) => {
                const Icon = iconByLabel[label];
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-4 text-base font-semibold text-white">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-semibold text-white">Contact</h3>
          <ul className="space-y-3 text-sm">
            {contact.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <a href={`mailto:${contact.email}`} className="break-all transition-colors hover:text-accent">
                  {contact.email}
                </a>
              </li>
            )}
            {contact.phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="transition-colors hover:text-accent">
                  {contact.phone}
                </a>
              </li>
            )}
            {contact.location && (
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-accent" />
                {contact.location}
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-semibold text-white">Get Started</h3>
          <p className="text-sm leading-relaxed">
            Create a free account to find a tutor or post your own tuition batch.
          </p>
          <Link
            href="/sign-up"
            className="mt-4 inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Join Now
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-sm sm:px-6 lg:px-8">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

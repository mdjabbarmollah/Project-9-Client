# MentorLagbe — Smart Tuition & Mentorship Platform

MentorLagbe is a Next.js web application that connects students with verified tutors and mentorship batches. Students can search and filter tuitions, apply, save listings, and manage their applications; tutors can post and manage tuitions and review applicants; admins can moderate tuitions, users, and transactions.

## Features (Requirements R20–R36)

| ID | Feature |
|----|---------|
| R20 | Public pages: Home, About, Pricing, Browse Tuitions, Tuition Details, Sign In, Sign Up, and payment success/cancel pages |
| R21 | Role-based dashboards for Admin, Tutor, and Student with guarded routes and a shared dashboard shell |
| R22 | Shared Navbar and Footer on all public pages, with navigation, quick links, and contact information |
| R23 | Home page sections: Hero, How It Works, Popular Subjects, Featured Tuitions, Stats/Testimonials, Pricing Preview, and CTA banner |
| R24 | Tuition browsing with keyword search, filters, and pagination |
| R25 | Tuition details page with apply dialog, bookmark/save, and related actions |
| R26 | Sign-in and sign-up flows with field validation and clear error feedback |
| R27 | Pricing plans with a billing-period toggle |
| R28 | Global loading, error, and 404 (not-found) states |
| R29 | Toast notifications for user feedback (Sonner) |
| R30 | Forms built with `react-hook-form` and `zod` validation schemas |
| R31 | Image uploads via ImgBB from the image picker hook |
| R32 | Responsive layouts across mobile, tablet, and desktop breakpoints |
| R33 | Dark/light theme switching with system-preference support (next-themes) |
| R34 | Accessible contrast, labelled controls, and keyboard-friendly interactive elements |
| R35 | No console errors during normal use |
| R36 | No errors on page reload / direct URL navigation |

## Links

- **Live frontend:** https://projectname9.vercel.app
- **Client repository:** https://github.com/mdjabbarmollah/Project-9-Client
- **Server repository:** https://github.com/mdjabbarmollah/Project-9-Server

## Demo Credentials

These are **seeded demo accounts**. The password is defined by the seed script in the server repository.

| Role  | Email                      | Password     |
|-------|----------------------------|--------------|
| Admin | admin@mentorlagbe.com      | Password123  |
| Tutor | rahim@mentorlagbe.com      | Password123  |
| Student | sadia@mentorlagbe.com    | Password123  |

## Local Development Setup

1. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

2. In `.env.local`, set `NEXT_PUBLIC_API_URL` to point at your running backend. (Only the variable name is documented here — no values are stored in this repository.)

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the backend separately — see the server repository README for its setup and seed instructions. The frontend expects the API to be reachable at the URL configured in step 2.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Packages Used

Every dependency and devDependency declared in `client/package.json`, with a one-line purpose:

| Package | Purpose |
|---------|---------|
| `@base-ui/react` | Headless, accessible UI primitives used to build interactive components. |
| `@hookform/resolvers` | Adapters (e.g. Zod resolver) that connect validation schemas to `react-hook-form`. |
| `better-auth` | Authentication client/session handling for sign-in and sign-up. |
| `class-variance-authority` | Builds variant-based, type-safe class names for reusable UI components. |
| `cn` | Helper for conditionally composing and merging CSS class names. |
| `date-fns` | Date formatting and manipulation utilities. |
| `embla-carousel-react` | Carousel/slider component used for home-page carousels. |
| `framer-motion` | Animations and transition effects for UI elements. |
| `lucide-react` | General-purpose icon set used throughout the interface. |
| `next` | React framework providing the App Router, routing, rendering, and build tooling. |
| `next-themes` | Light/dark theme switching with system-preference detection. |
| `react` | Core React library for building the component UI. |
| `react-dom` | React renderer for the browser DOM. |
| `react-hook-form` | Form state management, validation, and submission handling. |
| `react-icons` | Brand/social icon set (e.g. GitHub, X, Facebook, LinkedIn) used in the footer. |
| `shadcn` | CLI/config for scaffolding reusable, accessible UI components (`components.json`). |
| `sonner` | Toast notification system for user feedback. |
| `tw-animate-css` | Tailwind CSS v4 animation/keyframe utilities. |
| `zod` | Schema declaration and runtime validation for forms and data. |
| `@tailwindcss/turbopack` | Tailwind CSS v4 integration for Next.js/Turbopack builds. |
| `babel-plugin-react-compiler` | Babel plugin enabling the React Compiler during builds. |
| `daisyui` | Tailwind CSS component and theme plugin. |
| `eslint` | Static analysis and linting for JavaScript/JSX. |
| `eslint-config-next` | Next.js-specific ESLint rules and configuration. |
| `tailwindcss` | Utility-first CSS framework for styling the application. |
| `@playwright/test` | QA-only browser automation used by `npm run qa` (not a runtime dependency). |

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js development server on http://localhost:3000. |
| `npm run build` | Create an optimized production build. |
| `npm run lint` | Run ESLint over the project. |
| `npm run qa` | Run the Playwright QA suite; results are written to `qa-results.txt`, which is git-ignored. |
| `npm run flows` | Run the end-to-end flow checks (sign-up, apply/cancel, bookmarks, tuition CRUD, approvals, role changes, profile sync). |
| `npm run payment-qa` | Verify Stripe checkout, success replay, declined card, cancellation, and the admin transactions table. |
| `node scripts/verify-flows.mjs` | Extra flow checks: duplicate application, free bookmark limit, tutor post limit, applicant acceptance. |

Backend seed and smoke-test commands live in the **server repository** — https://github.com/mdjabbarmollah/Project-9-Server — see its README.

## Design: current palette

`src/app/globals.css` is the single source of colour. The current palette uses a deep plum/mauve primary with an amber accent and cool blue-grey surfaces:

| Token | Light | Dark |
|-------|-------|------|
| Primary | `#3B2630` | `#E7C98A` |
| Brand primary deep | `#100C18` | `#100C18` |
| Brand primary light | `#5D3B2C` | `#F8C85C` |
| Accent (amber) | `#F5B82E` | `#F5B82E` |
| Background (blue-grey) | `#F5F7FC` | `#0B1223` |

Amber surfaces always carry dark ink (`#16203A`); amber text on white is never used. Components reference theme tokens (`bg-primary`, `text-accent-foreground`, `bg-brand-primary-deep`) rather than hard-coded colours. Body text is at least 4.5:1 against its background; borders and large text are at least 3:1.

## Navbar decision

At 1024px and wider, signed-in users always see the avatar, name, role badge, Dashboard, Update Profile and Sign Out. From 1280px the actions show labels beside their icons; between 1024px and 1279px they are icon-only with `title` and `aria-label` for accessibility. Below 1024px the existing sheet menu is unchanged.

## Copy and testimonials policy

All page copy is original to this project. No logo, image, text or layout was copied from a reference site. **Testimonials on the home page are sample text for demonstration only** — they are labelled as sample in the UI and here in the README.

## Auth redirect behaviour

A direct sign-in or sign-up (navbar, footer, auth page cross-links) lands on the Home page `/` with a toast. When an action requires login — a dashboard route, upgrading on `/pricing`, or applying on `/tuitions/[id]` — the app adds `?redirect=<path>` and returns the user to that exact section after success. The redirect value is sanitised to local paths only.

## Google login

The "Sign in with Google" / "Sign up with Google" option is always visible on `/sign-in` and `/sign-up`, using the current site palette. Until Google Cloud credentials are added, clicking it shows a short notice instead of starting the OAuth flow — nothing secret is read by the browser.

To activate the real flow later:

1. Create OAuth credentials in Google Cloud and set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the server `.env` (see the server README).
2. Add the server callback URL (`<BETTER_AUTH_URL>/api/auth/callback/google`) as an authorized redirect URI in Google Cloud.
3. Restart the server. The client detects the keys through the public `/api/auth/google-status` endpoint automatically — no frontend flag is needed.

The real Google OAuth flow is not verified here without real credentials.

## Cover images

Tuitions use direct ImgBB image links from `server/src/seed/covers.json`. Links may use `https://i.ibb.co/` or `https://i.ibb.co.com/` and must end in `.jpg`, `.jpeg`, `.png` or `.webp`. Page links such as `https://ibb.co/xxxx` are not images and are ignored. An optional `byTitle` map overrides a subject cover for a specific card; all 12 seeded tuitions currently have a direct link. Subjects without a link use the designed fallback block (deep indigo background, amber GraduationCap icon, small white subject name). No SVG URLs are used.

To add covers: place `math.jpg`, `physics.jpg`, etc. in `server/seed-assets` and run `npm run upload-covers` in the server folder, or edit `covers.json` by hand with direct links. Use `npm run sync-covers` to push `byTitle` links into the database without resetting tuitions, or `npm run seed` for a full reset. Restart both servers afterwards.

## Owner checklist

1. Fill site name, tagline, contact details, social links and GitHub links in `src/lib/site.js` / `.env.example`.
2. The live frontend and repository links above are filled in.
3. Confirm the supplied direct cover links in `covers.json` (all 12 are populated); re-run `npm run sync-covers` if you edit them.
4. Add Google keys only if Google login is wanted.
5. Fill the production `NEXT_PUBLIC_API_URL` and deploy.
6. Keep all keys out of chat and out of commits.

No secret values or real URLs beyond the owner's public contact/social links are stored here.

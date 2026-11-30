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

- **Live frontend:** `<LIVE_FRONTEND_URL>`
- **Client repository:** `<GITHUB_CLIENT_URL>`
- **Server repository:** `<GITHUB_SERVER_URL>`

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

Backend seed and smoke-test commands live in the **server repository** — see `<GITHUB_SERVER_URL>` and the server README.

## Notes

Testimonials on the home page are sample text for demonstration only.

Social links and contact details are configured in `src/lib/site.js` (overridable via the `NEXT_PUBLIC_*` variables in `.env.example`). Empty values are hidden rather than rendered as dead links.

Only the environment variable name `NEXT_PUBLIC_API_URL` is documented. No secret values or real URLs are stored here.

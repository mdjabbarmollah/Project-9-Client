# MentorLagbe — Submission Information

## Live Links

| Item | URL |
|------|-----|
| Frontend (live site) | https://projectname9.vercel.app |
| Backend API | https://project-9-server-tau.vercel.app |
| Backend health check | https://project-9-server-tau.vercel.app/ |

## GitHub Repositories

| Project | Repository |
|---------|------------|
| Client (frontend) | https://github.com/mdjabbarmollah/Project-9-Client |
| Server (backend) | https://github.com/mdjabbarmollah/Project-9-Server |

## Demo Accounts (seeded)

Password for **all** accounts below: `Password123`

| Role | Email | Notes |
|------|-------|-------|
| Admin | admin@mentorlagbe.com | Full admin panel access |
| Tutor | rahim@mentorlagbe.com | Pro plan, 6 tuitions |
| Tutor | nusrat@mentorlagbe.com | Free plan |
| Tutor | tanvir@mentorlagbe.com | Free plan, 3 tuitions (post limit demo) |
| Student | sadia@mentorlagbe.com | Free plan, sample applications |
| Student | imran@mentorlagbe.com | Free plan |

## Quick Test Flow

1. Open https://projectname9.vercel.app
2. Sign in with `admin@mentorlagbe.com` / `Password123` → `/dashboard/admin`
3. Approve/reject a tuition in Tuition Approval, manage roles in Users
4. Browse Tuitions → open a batch → sign in as `sadia@mentorlagbe.com` to apply/bookmark
5. Sign in as `rahim@mentorlagbe.com` → Tutor dashboard → manage applicants
6. Upgrade with Stripe test card `4242 4242 4242 4242` → `/payment/success`

## Notes

- Testimonials on the home page are sample text for demonstration only.
- Google Sign-In is configured; real Google OAuth flow depends on the live Google Cloud credentials.
- Replace the `<LIVE_FRONTEND_URL>` placeholder in `README.md` with the frontend URL above if required by the submission form.
- Rotate all secrets (MongoDB, JWT, BetterAuth, Stripe, ImgBB) after submission testing.

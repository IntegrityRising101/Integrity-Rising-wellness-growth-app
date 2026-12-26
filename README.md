# Integrity Rising — The Wellness & Growth App

**The Integrity Movement**  
*Learn • Grow • Heal • Rise*  
**United by Truth, Driven by Purpose**

Integrity Rising is a wellness, personal-growth, education, community, and support platform. It is designed to make practical tools and resources easier to find in one welcoming place.

## Open the published app

**[Launch Integrity Rising — Wellness & Growth App](https://integrityrising101.github.io/Integrity-Rising-wellness-growth-app/)**

The app is published as a web app and can be opened in a modern web browser on a computer, tablet, or phone. This link opens the live app; it is not a direct APK or App Store download.

## Why I created Integrity Rising

I created Integrity Rising because I believe everyone deserves an opportunity to change their life, regardless of where they've been or what they've experienced.

Life isn't always easy. People face addiction, trauma, unhealthy relationships, mental health challenges, financial struggles, loss, and moments when they feel alone or uncertain about their future.

I wanted to build something meaningful—something that could provide practical resources, encouragement, education, and opportunities for personal development. I believe our past does not have to determine our future. We do not have to be perfect to make a difference; we can still be learning, healing, and rebuilding while helping others find hope.

Integrity Rising is my commitment to creating something bigger than myself: a movement that encourages people to take responsibility for their growth, recognize their worth, and discover what is possible when they refuse to give up.

**This isn't just an app. It's a movement built around the belief that people can grow, heal, change, and rise.**

## App areas

- **Dashboard:** personal home, shortcuts, encouragement, and progress.
- **Community:** topic rooms, discussions, member connections, resources, and moderation.
- **Wellness Center:** guided wellness tools, self-reflection, stress relief, and AI resources.
- **Integrity Rising Academy:** education and personal development.
- **Safety & Support:** mental health resources, domestic violence support links, safety planning, and incident tools.
- **My Growth:** goals, gratitude, achievements, and challenges.
- **My Account:** member profile and personalization.

## Technology

- React and Vite
- JavaScript and CSS
- Supabase client, database, authentication, and Edge Functions (where configured)
- GitHub Actions and GitHub Pages

## Development and launch plan

The master project record is maintained here:

**[Integrity Rising App Development and Launch Plan](docs/INTEGRITY_RISING_APP_DEVELOPMENT_AND_LAUNCH_PLAN/README.md)**

Start with the [Project Documentation Index](docs/README.md) for the complete document directory and repository map.

Supporting documents:
- [Detailed task checklist and progress log](docs/INTEGRITY_RISING_APP_TODO.md)
- [Secure AI backend setup](docs/SECURE_AI_BACKEND.md)
- [Community chat rooms release checklist](docs/CHAT_ROOMS_RELEASE_CHECKLIST.md)

## Local development

Install dependencies:

```bash
npm install
npm run dev
```

Run the project checks and production build:

```bash
npm run check
```

## Configuration and safety

The Supabase browser client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (the legacy `VITE_SUPABASE_ANON_KEY` remains a fallback). For GitHub Pages, add both values as GitHub Actions repository secrets under Settings → Secrets and variables → Actions. The app uses a publishable/anon key only; never put a Supabase secret key, service-role key, or database password in frontend code, GitHub source files, or browser storage.

The app uses Supabase Auth sessions to guard the Dashboard, My Growth, Community, Wellness Center, and Academy. The Home page, Account sign-in page, and Safety & Support resources remain reachable without signing in. Database Row Level Security remains the enforcement layer for private records; hiding a section in the browser is not a substitute for RLS.

In the Supabase Dashboard, open **Authentication → URL Configuration** and set the Site URL to `https://integrityrising101.github.io/Integrity-Rising-wellness-growth-app/`. Add that same exact URL under **Redirect URLs** so email confirmation and password-reset links return to the app. Confirm the Email provider is enabled under **Authentication → Sign In / Providers**. The app's current sign-up and recovery forms use email/password authentication.

The app provides educational and peer-support resources. It is not a substitute for emergency services, professional mental health care, legal advice, or individualized safety planning. The app is not monitored for emergencies.

## Launch status

**Published web app with ongoing development and maintenance.** Open the live app using the link near the top of this README. A successful deployment does not by itself prove that every Supabase policy, member permission, safety resource, or live service is ready; continue to follow the project's launch checklist.

---

**Founder:** Christina Engel  
**Integrity Rising — United by Truth, Driven by Purpose.**

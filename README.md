# Festora website

The marketing site for Festora at https://festora.221blabs.com. Plain HTML, CSS and a little JavaScript. No framework. Only the sign-in code has a build step (see `account/`).

- `site/`: everything that is served. Pages are `site/*.html` and are served without `.html` (clean URLs).
- `site/assets/style.css` and `site/assets/app.js`: the stylesheet and the main script.
- `account/account.js`: source of the website sign-in (`/login`, `/signup`, `/account`), using the same Firebase accounts as the app. Run `npm ci --ignore-scripts && npm run build` in `account/` to rebuild `site/assets/account.js`. Registering, paying and creating events stay in the app.
- Security headers (which scripts may run, who may frame the site) are in `vercel.json`. A new outside service must be added to `Content-Security-Policy` there or the browser blocks it.
- `site/.well-known/assetlinks.json`: Android app links for `com.labs221.festora`. **Do not remove it.** The app opens `festora.221blabs.com/events/{id}` and `/organizers/{uid}` links directly. On the web those paths show `site/open.html`, which sends people to the app or Google Play.
- `vercel.json`: clean URLs, those rewrites, redirects from the old site's routes, and headers.

The app opens these pages in its in-app browser: `/terms`, `/privacy`, `/refunds`, `/community-guidelines`, `/delete-account`. Keep those paths working.

Rules from the owner:
- The fee table (₹4 under ₹100, ₹15 from ₹100 to under ₹500, ₹18 from ₹500 to ₹1,000, ₹26 above ₹1,000, once per order) must match `Pricing.kt` and the server in festora-mobile. Change it only when the owner asks. It appears in `index.html`, `fees.html`, `for-organizers.html`, `terms.html` and `assets/app.js`.
- `organizer-terms.html` is word for word the Organizer Terms (version 2) that organizers accept in the app. Change it only together with the app.
- Only real Festora content: no made-up events, testimonials or numbers. The phone pictures are drawn in CSS and show no events.
- The legal pages should be reviewed by a lawyer.

The previous Next.js web app is kept on the `old-main` branch.

Preview locally with any static server that maps `/page` to `page.html`, or with `vercel dev`.

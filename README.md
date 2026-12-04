# The Nolo Mahj Club — basic site

Simple version of the club site for Kendria Driver (Nolensville, TN): Home, About, Learn Mahjong,
Upcoming Events, FAQ and Contact, with one inquiry form so every lead lands in one place.
Same look as the full site (kept separately in `nolo-mahj-club-website` for a future upgrade).
Built by Couture House Co. Plain static site, no build step.

## Files
- `index.html` — the whole page
- `js/events.js` — EDIT to update Upcoming Events (past dates move to "Recently at the table" automatically)
- `js/config.js` — optional Google Sheet link for inquiries
- `js/main.js`, `js/tiles.js` — interactions, motion, SVG mahjong tiles
- `setup/` — inquiry tracking guide and Google Apps Script (not served publicly)

## Inquiries
The Contact form is a Netlify Form named `contact`. See `setup/LEAD-TRACKING.md` to turn on
email alerts and (optionally) Kendria's Google Sheet of inquiries.

## Deploy
Netlify: drag this folder onto the site's Deploys page, or connect a GitHub repo (no build command, publish `.`).
Link previews and canonical tags point to https://nolo-mahj-club-official.netlify.app/

## Before launch
- Portrait of Kendria for About (look for the REPLACE comment in index.html)
- Confirm her bio text and the next event dates in `js/events.js`
- Add her email to Netlify form notifications

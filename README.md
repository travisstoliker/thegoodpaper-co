# The Good Paper

The Good Paper is a free weekly broadsheet of verified good news, published at [https://thegoodpaper.co](https://thegoodpaper.co).

This repository is the whole site. Cloudflare Pages serves it from the repository root. There is no build step.

Issue No. 1 is dated December 16, 2026 and covers December 8 to December 16, 2026. The front page is the latest issue. Each issue also has a permanent permalink under `/issues/`.

## Editorial and design rules

Check this list on every issue. `scripts/verify.py` enforces the items a script can check.

- Publish verified stories of human progress in science, medicine, energy, and capitalism.
- Never feature nonprofits, charities, or donations.
- Do not invent facts, numbers, or quotes. Start from the sources, then write.
- No FDA boilerplate, side-effect warnings, or defensive wet-blanket caveats. Do not write "The label warns...", "remain investigational", "does not replace routine screening", or anything in that family. Keep the story on the breakthrough and the real-world impact.
- Every story must clearly explain why the breakthrough is great for real people (what changes in their lives, what results they got, and what they had before), not just define a condition or announce an approval.
- A reader who reads ONLY the headlines must come away accurately educated about what actually happened and how it works. Every headline must state the concrete mechanism and real-world result in plain English, with zero vague or cutesy phrasing and zero company/brand names.
- Headlines lead with the human milestone or the real-world benefit. Never put a company or brand name in a headline. Name the company or brand in the body copy.
- Story kickers are topics, such as "Cancer screening" or "Kidney stones". Never use a city or suburb name as a kicker.
- Link every story to the sources it uses. Each source link is an ultra-short outlet name. Separate names with ` · `. No dates and no long descriptions in the link text. Example: `FDA · Eli Lilly`.
- When a story has strong real footage of the breakthrough or event (such as the Neuralink robotic arm clip or Feel-Good America rescues), embed the video cleanly right in the story on the website (preferring responsive youtube-nocookie.com embeds when available) and include a direct watch link in the email.
- Story body copy is a clean regular roman serif, with line height about 1.6 to 1.65 and generous space between stories, including side padding on a phone. Only the masthead motto is italic.
- Do not repeat masthead chrome, signup lines, or filler footer copy. The issue number appears once in the dateline. The nav is Latest, Archive, and RSS. Do not add a second sentence under the signup line, and do not add a footer note that the stories are linked above.
- Do not use an em dash (U+2014) or an en dash (U+2013) anywhere in the repository: HTML, CSS, JS, XML, `llms.txt`, this README, comments, alt text, or copy. Use commas, periods, colons, parentheses, hyphens, or a middle dot.

The voice of the paper is the motto on the front page: Traditional news asks what went worst. This paper asks what went best.

## File layout

```
index.html                     Latest issue (Issue No. 1)
issues/2026-12-16/index.html   Permanent copy of Issue No. 1
archive/index.html             Archive index
feed.xml                       RSS 2.0 feed
llms.txt                       Description for language models
og-image.png                   Social preview, 1200 by 630
favicon.svg                    Browser icon
css/styles.css                 Broadsheet stylesheet
schema.sql                     D1 table for subscribers
js/subscribe.js                Signup form, stays on this site
functions/api/subscribe.js     Pages Function: POST /api/subscribe
functions/api/unsubscribe.js   Pages Function: unsubscribe link
functions/_lib/latest-issue.js Issue No. 1 as the welcome email
functions/_lib/subscribers.js  Shared D1 table setup
404.html                       Unknown-address page
_headers                       Cloudflare Pages headers
scripts/verify.py              Dash, markup, feed, image, and link checks
scripts/make_og_image.py       Regenerates og-image.png
```

Pages link CSS, the icon, and the social image with root-absolute paths (`/css/styles.css?v=20261216b`, `/favicon.svg`, `/og-image.png`) so a nested issue still loads them when the site is served from the repository root. Cloudflare Pages caches `/css/styles.css` for 4 hours, so the stylesheet link carries a version query. Bump that query when the CSS changes.

## Local preview

From the repository root:

```bash
python3 -m http.server 8080
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). Also check `/archive/`, `/issues/2026-12-16/`, `/feed.xml`, and `/llms.txt`.

That static server does not run Pages Functions. `/api/subscribe` runs on Cloudflare Pages once the `DB` binding and `RESEND_API_KEY` are set.

Run the checker before you commit:

```bash
python3 scripts/verify.py
```

The checker needs Python 3 and Pillow (`pip install pillow`). It fails if any file contains U+2014 or U+2013. It also fails on wet-blanket phrases in the published copy, on a source link longer than 35 characters or dated in the link text, and on story type that is still italic.

## Cloudflare Pages

Create a Pages project for this repository (`travisstoliker/thegoodpaper-co`).

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | empty (no build) |
| Build output directory | `/` (repository root) |
| Root directory | repository root |
| Custom domain | `thegoodpaper.co` |

In the Pages project, add the custom domain `thegoodpaper.co`. If DNS is on Cloudflare, attach the domain from the Pages custom-domains screen. If DNS is elsewhere, create the CNAME or apex records Cloudflare shows for the project.

`_headers` sets `Content-Type: application/rss+xml` for `/feed.xml` and `text/plain` for `/llms.txt`.

Pushing to `main` publishes the site. Confirm `/`, `/archive/`, `/issues/2026-12-16/`, `/feed.xml`, `/og-image.png`, and `/llms.txt` on the production URL after the deploy finishes.

## Mail list

The weekly issue is a free email. Readers subscribe on thegoodpaper.co and stay on thegoodpaper.co. Issue No. 1 is sent as soon as they sign up. The page does not name the company that delivers the mail.

The signup form on the front page, the archive, and each issue page posts to `/api/subscribe` with `method="post"` and an email input (`type="email"`, `name="email"`, `required`). The button reads "Subscribe free". The line above the form says one email each week, with the paper, and that it is free. Do not add a second line that repeats the offer.

`/js/subscribe.js` posts JSON to `/api/subscribe` when JavaScript is available, disables the button while the request is in flight, and writes the confirmation or the error inside the signup box. It also shows the confirmation when the URL contains `?subscribed=1`. Without JavaScript, the browser posts the form. The function answers that plain post with `303` to the same path plus `?subscribed=1#subscribe`.

`functions/api/subscribe.js` is the Cloudflare Pages Function for `POST /api/subscribe`. It reads three bindings:

| Binding | Required | Purpose |
| --- | --- | --- |
| `DB` | yes | D1 database. The binding name in the Pages project is `DB`. |
| `RESEND_API_KEY` | yes | Encrypted secret. The function sends `Authorization: Bearer` plus this value to `POST https://api.resend.com/emails`. |
| `FROM_EMAIL` | no | From address. The default is `The Good Paper <hello@thegoodpaper.co>`. |

Create a D1 database and attach it to the Pages project with the variable name `DB`. Apply `schema.sql` to that database. The function also runs `CREATE TABLE IF NOT EXISTS subscribers` before it writes, so the first signup still works if the table is missing. Columns: `id`, `email` (unique, case insensitive), `status` (`active` by default), `unsubscribe_token` (unique), `created_at`, and `unsubscribed_at`.

A new address is stored as `active` and receives Issue No. 1 immediately. The letter is `functions/_lib/latest-issue.js`. Subject: `The Good Paper, Issue No. 1: December 16, 2026`. The letter links to `https://thegoodpaper.co/issues/2026-12-16/` and to `https://thegoodpaper.co/api/unsubscribe?token=...`. The send sets `List-Unsubscribe` and `List-Unsubscribe-Post` so a mail app can unsubscribe in one step.

If the address is already `active`, the function does not send another copy. The JSON response is `{ ok: true, alreadySubscribed: true, message: "You are already on the list for The Good Paper." }`. If the address was `unsubscribed`, it becomes `active` again (`unsubscribed_at` cleared) and Issue No. 1 is sent.

`GET /api/unsubscribe?token=...` only shows a confirmation page. It does not change the list, so a mail scanner that prefetches the link cannot remove a reader. The page posts to `/api/unsubscribe` with a hidden token and a "Confirm unsubscribe" button. That POST shows "You have been unsubscribed" on thegoodpaper.co. A one-click mail client posts `List-Unsubscribe=One-Click` and gets HTTP 200 with the body `OK`.

The signup form also has a hidden `website` field. If that field is filled, the function returns the usual success message and does not write to D1 or send mail. Each IP, from `CF-Connecting-IP`, may try to subscribe 5 times an hour. The counts live in `signup_rate_limits`. The sixth try gets HTTP 429.

The address in `FROM_EMAIL` has to be on a domain the mail account is allowed to send from, or the letter will not go out. Do not commit `RESEND_API_KEY`. Do not put the key in a page, a log line, or an error the reader can see. Do not replace the form with a script that only pretends to subscribe. Addresses should reach the list through `/api/subscribe`.

## Cloudflare Web Analytics

Every HTML page includes the beacon:

```html
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "d9203c93f426418db28813c26ec8bc3a"}'></script>
```

Token: `d9203c93f426418db28813c26ec8bc3a`

Keep that tag on every new HTML page, including future issues and the archive.

## Weekly issue checklist

1. Pick the issue date (`YYYY-MM-DD`) and the days the issue covers.
2. Verify each story against a primary source. Record the date and the URL. Drop any item you cannot source.
3. Drop nonprofits, charities, and donations, even when the underlying news is real. Follow the editorial and design rules: topic kickers, short source names, roman story type, real footage embedded in the story with a watch link in the email, and no wet-blanket caveats. Every story must clearly explain why the breakthrough is great for real people (what changes in their lives, what results they got, and what they had before), not just define a condition or announce an approval. Write every headline so a reader of the headlines alone learns what happened, how it works, and the real-world result, in plain English, with no vague phrasing and no company or brand names.
4. Write `/issues/YYYY-MM-DD/index.html` in the same broadsheet as Issue No. 1. Use root-absolute asset paths. Include the signup form (`action="/api/subscribe"`), `/js/subscribe.js`, the RSS link, the social meta tags, the canonical URL `https://thegoodpaper.co/issues/YYYY-MM-DD/`, and the analytics beacon.
5. Copy that issue onto `/index.html`. Point the front page canonical URL and `og:url` at `https://thegoodpaper.co/`. Keep a visible link to the permanent issue.
6. Add the issue to `/archive/index.html` with the date, the lead headline, and a link to `/issues/YYYY-MM-DD/`.
7. Add an `<item>` to `/feed.xml`. Set `<link>` and `<guid>` to the permanent issue URL. Update `<lastBuildDate>`.
8. Update `/llms.txt` with the new issue summary and its primary source links. Update `functions/_lib/latest-issue.js` when a new subscriber should receive that issue instead of Issue No. 1.
9. If the social image should change, run `python3 scripts/make_og_image.py` and keep the file at 1200 by 630. The script looks for Playfair Display and Libre Baskerville in `/tmp/fonts` or `fonts/`, then Liberation Serif.
10. Run `python3 scripts/verify.py`. Fix anything it reports. Preview from the repository root and click the new issue, the archive, the feed, and the signup form (the form should post to `/api/subscribe`, not to a third-party address).
11. Commit and push to `main` so Cloudflare Pages can publish.

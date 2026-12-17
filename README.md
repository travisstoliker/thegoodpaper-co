# The Good Paper

The Good Paper is a free weekly broadsheet of verified good news, published at [https://thegoodpaper.co](https://thegoodpaper.co).

This repository is the whole site. Cloudflare Pages serves it from the repository root. There is no build step.

Issue No. 1 is dated December 16, 2026 and covers December 8 to December 16, 2026. The front page is the latest issue. Each issue also has a permanent permalink under `/issues/`.

## Editorial rules

- Publish verified stories of human progress in science, medicine, energy, and capitalism.
- Never feature nonprofits, charities, or donations.
- Link every story to the sources it uses. Keep investigational products described as investigational.
- Do not invent facts, numbers, or quotes. Start from the sources, then write.
- Do not use an em dash (U+2014) or an en dash (U+2013) anywhere in the repository: HTML, CSS, JS, XML, `llms.txt`, this README, comments, alt text, or copy. Use commas, periods, colons, parentheses, or hyphens.

The voice of the paper is the motto on the front page: traditional news answers what is the worst thing that happened in the world today. This paper answers what is the best thing.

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
404.html                       Unknown-address page
_headers                       Cloudflare Pages headers
scripts/verify.py              Dash, markup, feed, image, and link checks
scripts/make_og_image.py       Regenerates og-image.png
```

Pages link CSS, the icon, and the social image with root-absolute paths (`/css/styles.css`, `/favicon.svg`, `/og-image.png`) so a nested issue still loads them when the site is served from the repository root.

## Local preview

From the repository root:

```bash
python3 -m http.server 8080
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). Also check `/archive/`, `/issues/2026-12-16/`, `/feed.xml`, and `/llms.txt`.

Run the checker before you commit:

```bash
python3 scripts/verify.py
```

The checker needs Python 3 and Pillow (`pip install pillow`). It fails if any file contains U+2014 or U+2013.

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

## Buttondown

The weekly issue is a free email, sent through Buttondown. The account username is `stoliker`.

The signup form on the front page, the archive, and each issue page posts directly to:

`https://buttondown.com/api/emails/embed-subscribe/stoliker`

The form uses `method="post"`, an email input (`type="email"`, `name="email"`, `required`), and `<input type="hidden" value="1" name="embed" />`. The button reads "Subscribe free". A note under the form says it is a free weekly issue, delivered by email.

Do not replace that form with a script that only pretends to subscribe. Addresses should reach Buttondown.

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
3. Drop nonprofits, charities, and donations, even when the underlying news is real.
4. Write `/issues/YYYY-MM-DD/index.html` in the same broadsheet as Issue No. 1. Use root-absolute asset paths. Include the Buttondown form, the RSS link, the social meta tags, the canonical URL `https://thegoodpaper.co/issues/YYYY-MM-DD/`, and the analytics beacon.
5. Copy that issue onto `/index.html`. Point the front page canonical URL and `og:url` at `https://thegoodpaper.co/`. Keep a visible link to the permanent issue.
6. Add the issue to `/archive/index.html` with the date, the lead headline, and a link to `/issues/YYYY-MM-DD/`.
7. Add an `<item>` to `/feed.xml`. Set `<link>` and `<guid>` to the permanent issue URL. Update `<lastBuildDate>`.
8. Update `/llms.txt` with the new issue summary and its primary source links.
9. If the social image should change, run `python3 scripts/make_og_image.py` and keep the file at 1200 by 630. The script looks for Playfair Display and Libre Baskerville in `/tmp/fonts` or `fonts/`, then Liberation Serif.
10. Run `python3 scripts/verify.py`. Fix anything it reports. Preview from the repository root and click the new issue, the archive, the feed, and the signup form (the form should post to Buttondown, not to a dummy address).
11. Commit and push to `main` so Cloudflare Pages can publish.

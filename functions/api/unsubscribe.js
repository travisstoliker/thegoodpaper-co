// Pages Function for /api/unsubscribe.
// GET shows a page on this site. POST answers one-click unsubscribe with 200.

import { ensureSubscribers } from "../_lib/subscribers.js";

const HOME = "https://thegoodpaper.co/";
const TOKEN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function onRequestGet(context) {
  const token = await readToken(context.request);
  const result = await markUnsubscribed(context, token);
  const status = result === "gone" ? 404 : result === "down" ? 500 : 200;
  return htmlResponse(status, result === "ok" ? "done" : result === "down" ? "down" : "invalid");
}

export async function onRequestPost(context) {
  const token = await readToken(context.request);
  const result = await markUnsubscribed(context, token);
  if (result === "ok") {
    return new Response("OK", {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
  const status = result === "down" ? 500 : result === "gone" ? 404 : 400;
  return new Response(result === "down" ? "Unavailable" : "Not valid", {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function markUnsubscribed(context, token) {
  if (!TOKEN_RE.test(token)) return "invalid";
  const db = context.env && context.env.DB;
  if (!db || typeof db.prepare !== "function") return "down";
  try {
    await ensureSubscribers(db);
    const updated = await db.prepare(
      "UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = datetime('now') WHERE unsubscribe_token = ?"
    ).bind(token).run();
    const changes = updated && updated.meta ? Number(updated.meta.changes) || 0 : 0;
    if (!changes) {
      const row = await db.prepare(
        "SELECT status FROM subscribers WHERE unsubscribe_token = ?"
      ).bind(token).first();
      if (!row || row.status !== "unsubscribed") return "gone";
    }
    return "ok";
  } catch (err) {
    return "down";
  }
}

async function readToken(request) {
  const url = new URL(request.url);
  const fromQuery = (url.searchParams.get("token") || "").trim();
  if (fromQuery) return fromQuery;
  if (request.method !== "POST") return "";
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  try {
    if (contentType.includes("application/json")) {
      const data = await request.json();
      if (data && typeof data.token === "string") return data.token.trim();
      return "";
    }
    if (!contentType || contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const value = form.get("token");
      return typeof value === "string" ? value.trim() : "";
    }
  } catch (err) {
    return "";
  }
  return "";
}

function htmlResponse(status, kind) {
  return new Response(page(kind), {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function page(kind) {
  const title = kind === "done" ? "Unsubscribed | The Good Paper" : "Unsubscribe | The Good Paper";
  const headline = kind === "done"
    ? "You are off the list"
    : kind === "down"
      ? "The list is not available right now"
      : "This unsubscribe link is not valid";
  const deck = kind === "done"
    ? "The next issue will not be sent to you. You can join again any time from the paper."
    : kind === "down"
      ? "Please try the link again in a little while."
      : "The link may be old, or it may have been typed wrong.";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#f7f3e8">
  <meta name="robots" content="noindex">
  <title>${title}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&amp;family=Playfair+Display:wght@700;800&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body>
  <a class="skip" href="#notice">Skip to the notice</a>
  <article class="sheet">
    <header class="mast">
      <div class="ears">
        <p class="ear">thegoodpaper.co</p>
        <p class="ear">Mail list</p>
      </div>
      <h1 class="nameplate">The Good Paper</h1>
      <p class="tagline">Weekly Good News</p>
      <hr class="rule-thick">
      <p class="dateline">
        <span>Price: Free</span>
      </p>
      <hr class="rule">
      <p class="motto"><span class="motto-sentence">Traditional news asks what went worst.</span> <span class="motto-sentence">This paper asks what went best.</span></p>
      <hr class="rule-thick">
      <nav class="folio" aria-label="Paper">
        <a href="/">Latest</a>
        <span class="dot" aria-hidden="true"> · </span>
        <a href="/archive/">Archive</a>
        <span class="dot" aria-hidden="true"> · </span>
        <a href="/feed.xml">RSS</a>
      </nav>
    </header>
    <section class="notice" id="notice">
      <p class="kicker center">The mail list</p>
      <h2 class="headline">${headline}</h2>
      <p class="deck">${deck}</p>
      <p class="read-line"><a class="read-link" href="${HOME}">Back to The Good Paper</a></p>
    </section>
    <p class="colophon">
      <a href="${HOME}">thegoodpaper.co</a>
    </p>
  </article>
  <!-- Cloudflare Web Analytics -->
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "d9203c93f426418db28813c26ec8bc3a"}'></script>
</body>
</html>`;
}

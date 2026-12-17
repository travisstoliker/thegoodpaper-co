// Pages Function for /api/unsubscribe.
// GET only shows a confirmation page. Scanners that prefetch links do not remove anyone.
// POST removes the address: the confirm form gets an HTML page, and a one-click
// mail client gets plain 200.

import { ensureSubscribers } from "../_lib/subscribers.js";

const HOME = "https://thegoodpaper.co/";
const TOKEN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function onRequestGet(context) {
  const token = tokenFromUrl(context.request);
  if (!TOKEN_RE.test(token)) return htmlResponse(200, "invalid");
  return htmlResponse(200, "confirm", token);
}

export async function onRequestPost(context) {
  const submission = await readSubmission(context.request);
  const result = await markUnsubscribed(context, submission.token);
  if (submission.oneClick) {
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
  const status = result === "gone" ? 404 : result === "down" ? 500 : 200;
  const kind = result === "ok" ? "done" : result === "down" ? "down" : "invalid";
  return htmlResponse(status, kind);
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

function tokenFromUrl(request) {
  const url = new URL(request.url);
  return (url.searchParams.get("token") || "").trim();
}

async function readSubmission(request) {
  let token = tokenFromUrl(request);
  let oneClick = false;
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      if (!token) token = textValue(form.get("token"));
      if (textValue(form.get("List-Unsubscribe")) === "One-Click") oneClick = true;
      return { token, oneClick };
    }
    const raw = await request.text();
    if (contentType.includes("application/json")) {
      const data = JSON.parse(raw);
      if (!token && data && typeof data.token === "string") token = data.token.trim();
      return { token, oneClick };
    }
    const params = new URLSearchParams(raw);
    if (!token) token = (params.get("token") || "").trim();
    if ((params.get("List-Unsubscribe") || "") === "One-Click") oneClick = true;
    if (/List-Unsubscribe=One-Click/i.test(raw)) oneClick = true;
  } catch (err) {
    return { token, oneClick };
  }
  return { token, oneClick };
}

function textValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

function htmlResponse(status, kind, token) {
  return new Response(page(kind, token || ""), {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function page(kind, token) {
  const title = kind === "done"
    ? "Unsubscribed | The Good Paper"
    : "Unsubscribe | The Good Paper";
  const headline = kind === "confirm"
    ? "Unsubscribe from The Good Paper?"
    : kind === "done"
      ? "You have been unsubscribed"
      : kind === "down"
        ? "The list is not available right now"
        : "This unsubscribe link is not valid";
  const deck = kind === "confirm"
    ? "This stops the weekly issue. You can still read the paper."
    : kind === "done"
      ? "The next issue will not be sent to you. You can join again any time from the paper."
      : kind === "down"
        ? "Please try the link again in a little while."
        : "The link may be old, or it may have been typed wrong.";
  const action = kind === "confirm"
    ? `<form class="confirm-form" method="post" action="/api/unsubscribe">
        <input type="hidden" name="token" value="${escapeHtml(token)}">
        <button type="submit">Confirm unsubscribe</button>
      </form>`
    : `<p class="read-line"><a class="read-link" href="${HOME}">Back to The Good Paper</a></p>`;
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
  <link rel="stylesheet" href="/css/styles.css?v=20261216b">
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
      ${action}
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

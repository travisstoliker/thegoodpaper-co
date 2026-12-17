// Pages Function for POST /api/subscribe.
// Addresses live in context.env.DB. Mail is sent with context.env.RESEND_API_KEY.
// context.env.FROM_EMAIL is optional. Responses never include secrets.

import { latestIssue, unsubscribeUrlFor } from "../_lib/latest-issue.js";
import { ensureSubscribers } from "../_lib/subscribers.js";

const SEND_URL = "https://api.resend.com/emails";
const SUCCESS_MESSAGE = "You are in. Issue No. 1 is on its way to your inbox now.";
const ALREADY_MESSAGE = "You are already on the list for The Good Paper.";
const INVALID_MESSAGE = "Enter a valid email address.";
const UNAVAILABLE_MESSAGE = "The list is not available right now. Please try again later.";
const FAILED_MESSAGE = "The issue could not be sent. Please try again.";
const DEFAULT_FROM = "The Good Paper <hello@thegoodpaper.co>";

const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export async function onRequestPost(context) {
  const request = context.request;
  const wantsJson = prefersJson(request);

  let email = "";
  try {
    email = await readEmail(request);
  } catch (err) {
    return finish(request, wantsJson, 400, {
      ok: false,
      message: INVALID_MESSAGE,
    });
  }

  if (!isValidEmail(email)) {
    return finish(request, wantsJson, 400, {
      ok: false,
      message: INVALID_MESSAGE,
    });
  }
  email = email.toLowerCase();

  const db = context.env && context.env.DB;
  if (!db || typeof db.prepare !== "function") {
    return finish(request, wantsJson, 500, {
      ok: false,
      message: UNAVAILABLE_MESSAGE,
    });
  }

  let existing;
  try {
    await ensureSubscribers(db);
    existing = await db.prepare(
      "SELECT status, unsubscribe_token, unsubscribed_at FROM subscribers WHERE email = ?"
    ).bind(email).first();
  } catch (err) {
    return finish(request, wantsJson, 500, {
      ok: false,
      message: UNAVAILABLE_MESSAGE,
    });
  }

  if (existing && existing.status === "active") {
    return finish(request, wantsJson, 200, {
      ok: true,
      alreadySubscribed: true,
      message: ALREADY_MESSAGE,
    });
  }

  const apiKey = context.env && typeof context.env.RESEND_API_KEY === "string"
    ? context.env.RESEND_API_KEY.trim()
    : "";
  const fromEmail = context.env && typeof context.env.FROM_EMAIL === "string" && context.env.FROM_EMAIL.trim()
    ? context.env.FROM_EMAIL.trim()
    : DEFAULT_FROM;
  if (!apiKey) {
    return finish(request, wantsJson, 500, {
      ok: false,
      message: UNAVAILABLE_MESSAGE,
    });
  }

  let change;
  try {
    change = await remember(db, email, existing);
  } catch (err) {
    return finish(request, wantsJson, 500, {
      ok: false,
      message: UNAVAILABLE_MESSAGE,
    });
  }

  if (change.already) {
    return finish(request, wantsJson, 200, {
      ok: true,
      alreadySubscribed: true,
      message: ALREADY_MESSAGE,
    });
  }

  const unsubscribeUrl = unsubscribeUrlFor(change.token);
  const sent = await sendIssue({ apiKey, fromEmail, email, unsubscribeUrl });
  if (!sent) {
    await undo(db, email, change);
    return finish(request, wantsJson, 502, {
      ok: false,
      message: FAILED_MESSAGE,
    });
  }

  return finish(request, wantsJson, 200, {
    ok: true,
    message: SUCCESS_MESSAGE,
  });
}

async function remember(db, email, existing) {
  if (existing && existing.status !== "active") {
    await db.prepare(
      "UPDATE subscribers SET status = 'active', unsubscribed_at = NULL WHERE email = ?"
    ).bind(email).run();
    return {
      already: false,
      kind: "reactivate",
      token: existing.unsubscribe_token,
      unsubscribedAt: existing.unsubscribed_at,
    };
  }

  const token = crypto.randomUUID();
  try {
    await db.prepare(
      "INSERT INTO subscribers (email, unsubscribe_token) VALUES (?, ?)"
    ).bind(email, token).run();
    return { already: false, kind: "insert", token };
  } catch (err) {
    const again = await db.prepare(
      "SELECT status, unsubscribe_token, unsubscribed_at FROM subscribers WHERE email = ?"
    ).bind(email).first();
    if (!again) throw err;
    if (again.status === "active") return { already: true };
    await db.prepare(
      "UPDATE subscribers SET status = 'active', unsubscribed_at = NULL WHERE email = ?"
    ).bind(email).run();
    return {
      already: false,
      kind: "reactivate",
      token: again.unsubscribe_token,
      unsubscribedAt: again.unsubscribed_at,
    };
  }
}

async function undo(db, email, change) {
  try {
    if (change.kind === "insert") {
      await db.prepare("DELETE FROM subscribers WHERE email = ?").bind(email).run();
      return;
    }
    if (change.kind === "reactivate") {
      await db.prepare(
        "UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = ? WHERE email = ?"
      ).bind(change.unsubscribedAt, email).run();
    }
  } catch (err) {
    // The reader still gets a generic failure. Do not include the cause.
  }
}

async function sendIssue({ apiKey, fromEmail, email, unsubscribeUrl }) {
  const issue = latestIssue({ unsubscribeUrl });
  let response;
  try {
    response = await fetch(SEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: issue.subject,
        html: issue.html,
        text: issue.text,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
    });
  } catch (err) {
    return false;
  }
  await discard(response);
  return response.ok;
}

function prefersJson(request) {
  const header = request.headers.get("Accept") || "";
  let jsonQ = -1;
  let htmlQ = -1;
  for (const part of header.split(",")) {
    const bits = part.trim().split(";");
    const type = (bits[0] || "").trim().toLowerCase();
    if (!type) continue;
    let q = 1;
    for (let i = 1; i < bits.length; i += 1) {
      const param = bits[i].trim();
      if (param.slice(0, 2).toLowerCase() !== "q=") continue;
      const parsed = Number(param.slice(2));
      if (!Number.isNaN(parsed)) q = parsed;
    }
    if (type === "application/json") jsonQ = Math.max(jsonQ, q);
    if (type === "text/html" || type === "application/xhtml+xml" || type === "*/*") {
      htmlQ = Math.max(htmlQ, q);
    }
  }
  if (jsonQ < 0) return false;
  if (htmlQ < 0) return jsonQ > 0;
  return jsonQ > 0 && jsonQ >= htmlQ;
}

async function readEmail(request) {
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  if (contentType.includes("application/json")) {
    const data = await request.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) return "";
    return typeof data.email === "string" ? data.email.trim() : "";
  }
  const form = await request.formData();
  const value = form.get("email");
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email) {
  if (typeof email !== "string") return false;
  if (email.length < 3 || email.length > 254) return false;
  if (email.includes(" ") || email.includes("\n") || email.includes("\r")) return false;
  return EMAIL_RE.test(email);
}

async function discard(response) {
  try {
    await response.arrayBuffer();
  } catch (err) {
    // The upstream body is unused. Ignore a read failure.
  }
}

function finish(request, wantsJson, status, payload) {
  if (!wantsJson) {
    return Response.redirect(redirectUrl(request, redirectFlag(status, payload)), 303);
  }
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function redirectFlag(status, payload) {
  if (payload && payload.alreadySubscribed) return "already";
  if (payload && payload.ok) return "1";
  if (status === 400) return "invalid";
  return "error";
}

function redirectUrl(request, flag) {
  const here = new URL(request.url);
  let pathname = "/";
  const referer = request.headers.get("Referer") || "";
  if (referer) {
    try {
      const ref = new URL(referer);
      if (ref.origin === here.origin && ref.pathname) {
        pathname = ref.pathname;
      }
    } catch (err) {
      pathname = "/";
    }
  }
  const dest = new URL(pathname, here.origin);
  dest.search = "";
  dest.searchParams.set("subscribed", flag);
  dest.hash = "subscribe";
  return dest.toString();
}

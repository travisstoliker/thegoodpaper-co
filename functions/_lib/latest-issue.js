// Issue No. 1 as a welcome letter. Pass unsubscribeUrl for this subscriber.

const SUBJECT = "The Good Paper, Issue No. 1: December 16, 2026";
const ONLINE = "https://thegoodpaper.co/issues/2026-12-16/";
const UNSUBSCRIBE_PREFIX = "https://thegoodpaper.co/api/unsubscribe?token=";

export function unsubscribeUrlFor(token) {
  return UNSUBSCRIBE_PREFIX + encodeURIComponent(token || "");
}

const STORIES = [
  {
    kicker: "The lead",
    headline: "For the first time in nine years, a paralyzed man fed himself at Thanksgiving with his thoughts, and his mom sat down beside him to eat her own meal",
    deck: "On December 8 Neuralink said the FDA approved a study of independent at-home use for participants in its CONVOY trial, with no engineers in the room. The N1 implant and the robotic arm remain investigational. The implant reads the motor cortex and turns those signals into commands that move all seven joints at once, without switching modes.",
    sourceLabel: "Sources",
    sources: [
      ["Neuralink, December 8, 2026", "https://neuralink.com/updates/robotic-arm-embodiment/"],
      ["Inside BCI, December 9, 2026", "https://insidebci.com/news/2026-12-09-neuralink-robotic-arm-independent-home-use-fda-convoy/"],
    ],
  },
  {
    kicker: "Driverless taxis",
    headline: "Driverless taxis spread to 8 U.S. cities, and Tesla logged 3.1 million miles with no injuries it caused",
    deck: "Tesla's Cybercab opened to public riders in Miami on December 10. Tesla's robotaxi service lists 8 U.S. cities: Austin, Dallas, Fort Worth, Houston, Miami, Orlando, San Antonio, and Tampa. Tesla's safety report counts 3,112,541 miles driven with no safety monitor aboard, from January 22 to October 18, 2026, with 0 people injured by a robotaxi. 36,640 people died in traffic crashes in the United States in 2025, according to an NHTSA estimate.",
    sourceLabel: "Sources",
    sources: [
      ["CBS Miami, December 10, 2026", "https://www.cbsnews.com/miami/news/tesla-cybercab-launch-miami-third-city-robotaxi-riders-county-officials-waymo/"],
      ["Miami New Times, December 11, 2026", "https://www.miaminewtimes.com/news/tesla-launches-cybercabs-in-miami-with-5-rides-40603573/"],
      ["Tesla robotaxi safety report", "https://www.tesla.com/robotaxi/safety"],
      ["Smart Cities Dive, on the NHTSA estimate", "https://www.smartcitiesdive.com/news/us-traffic-deaths-decline-2025-nhtsa/816438/"],
    ],
  },
  {
    kicker: "Type 2 diabetes",
    headline: "A once-a-day pill already used for obesity is now approved for type 2 diabetes",
    deck: "Foundayo, Lilly's once-daily pill, was already approved in April 2026 to help adults with obesity lose weight. On December 11 it was approved for adults with type 2 diabetes, and Lilly said it is on sale. The label warns of thyroid C-cell tumors.",
    sourceLabel: "Sources",
    sources: [
      ["FDA, December 11, 2026", "https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-new-oral-glp-1-treatment-type-2-diabetes-mellitus"],
      ["Eli Lilly, December 11, 2026", "https://investor.lilly.com/news-releases/news-release-details/fda-approves-lillys-foundayo-orforglipron-once-daily-glp-1-pill"],
      ["Lilly, on availability", "https://www.lilly.com/hcp/medical-information/answers/is-foundayo-orforglipron-approved-and-is-it-available-309937"],
    ],
  },
  {
    kicker: "Houston",
    headline: "Apple starts assembling Mac minis in Houston, a first for that Mac",
    deck: "On December 15 Apple started shipping Mac minis assembled in Houston. This is the first time Apple has assembled the Mac mini in the United States. Apple has assembled the Mac Pro in Austin since 2013, and Mac mini parts still come from around the world.",
    sourceLabel: "Sources",
    sources: [
      ["Apple, December 15, 2026", "https://www.apple.com/newsroom/2026/12/apple-begins-mac-mini-final-assembly-in-houston/"],
      ["CNBC, December 15, 2026", "https://www.cnbc.com/2026/12/15/apple-starts-shipping-first-us-made-mac-minis-from-houston.html"],
      ["Apple, on Mac Pro in Austin since 2013", "https://www.apple.com/newsroom/2019/09/apples-new-mac-pro-to-be-made-in-texas/"],
    ],
  },
  {
    kicker: "Multiple myeloma",
    headline: "A myeloma drug that kept cancer from worsening far longer can now be used earlier",
    deck: "On December 10 Tecvayli was approved for more adults with relapsed or refractory multiple myeloma. It can now be used after as few as 1 earlier treatment, instead of at least 4. In the trial, at 18 months an estimated 69.8% of patients on Tecvayli had not seen their cancer worsen, versus 26.9% on the comparison treatments. The label warns that cytokine release syndrome and neurologic toxicity can be fatal, and the drug is sold only through a restricted program.",
    sourceLabel: "Sources",
    sources: [
      ["FDA, December 10, 2026", "https://www.fda.gov/drugs/cancer-approvals/fda-approves-teclistamab-relapsed-or-refractory-multiple-myeloma"],
      ["OncLive, December 10, 2026", "https://www.onclive.com/view/fda-approves-teclistamab-for-early-r-r-myeloma"],
    ],
  },
  {
    kicker: "Sunnyvale",
    headline: "One blood draw can now screen adults 50 and older for dozens of cancers, including many with no routine screening test",
    deck: "On December 15 the FDA approved Galleri, from GRAIL in Sunnyvale, California, the first approved blood test that screens for many types of cancer at once. It is for adults 50 and older, and it can look for cancers such as pancreatic, ovarian, and liver cancer, which are often found late. In one large study it correctly identified 35% of cancers over 12 months, so it does not replace routine screening.",
    sourceLabel: "Source",
    sources: [
      ["FDA, December 15, 2026", "https://www.fda.gov/news-events/press-announcements/first-fda-approval-multi-cancer-detection-blood-test-adults-aged-50-and-older"],
    ],
  },
  {
    kicker: "San Mateo",
    headline: "Kidney stones can now be broken up without cuts or anesthesia, while the patient stays awake",
    deck: "On December 16 SonoMotion, a private company in San Mateo, California, said the first commercial patients in the U.S. were treated with Break Wave at UCI Health. It breaks up kidney stones from outside the body, with no incision and no sedation or general anesthesia, while the patient stays fully awake. The company says kidney stones affect about 1 in 10 Americans.",
    sourceLabel: "Source",
    sources: [
      ["SonoMotion, December 16, 2026", "https://www.prnewswire.com/news-releases/first-commercial-patients-treated-with-sonomotions-anesthesia-free-kidney-stone-technology-at-uci-health-302968538.html"],
    ],
  },
  {
    kicker: "Sjogren's disease",
    headline: "For the first time, people with severe Sjogren's disease have a treatment aimed at the disease itself",
    deck: "On December 15 Novartis's Khondaya became the first targeted treatment for adults with severe Sjogren's disease, an autoimmune disease that causes severe dry mouth and dry eyes.",
    sourceLabel: "Sources",
    sources: [
      ["FDA, December 15, 2026", "https://www.fda.gov/news-events/press-announcements/fda-approves-first-treatment-severe-sjogrens-disease-chronic-autoimmune-condition"],
      ["Novartis, December 15, 2026", "https://www.novartis.com/news/media-releases/novartis-receives-fda-approval-khondaya-ianalumab-first-targeted-treatment-sjogrens-disease"],
    ],
  },
];

export function latestIssue({ unsubscribeUrl }) {
  const unsubscribe = typeof unsubscribeUrl === "string" ? unsubscribeUrl : "";
  return {
    subject: SUBJECT,
    html: renderHtml(unsubscribe),
    text: renderText(unsubscribe),
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHtml(unsubscribe) {
  const stories = STORIES.map((story, index) => {
    const links = story.sources.map(([label, href]) => {
      return `<a href="${escapeHtml(href)}" style="color:#1c140c;">${escapeHtml(label)}</a>`;
    }).join(". ");
    const rule = index === 1
      ? `<p style="margin:22px 0 8px;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;text-align:center;color:#1c140c;">Also this week</p>`
      : "";
    return `${rule}
      <p style="margin:18px 0 4px;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8b1e1e;">${escapeHtml(story.kicker)}</p>
      <h2 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.25;font-weight:normal;color:#1c140c;">${escapeHtml(story.headline)}</h2>
      <p style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.5;color:#1c140c;">${escapeHtml(story.deck)}</p>
      <p style="margin:0 0 4px;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:1.45;color:#3f342b;">${escapeHtml(story.sourceLabel)}: ${links}.</p>`;
  }).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(SUBJECT)}</title>
</head>
<body style="margin:0;padding:0;background:#cfc6b4;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Issue No. 1, December 16, 2026. Traditional news asks what went worst. This paper asks what went best.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#cfc6b4;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#f7f3e8;border:3px solid #1c140c;">
          <tr>
            <td style="padding:28px 28px 32px;">
              <p style="margin:0;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;text-align:center;color:#1c140c;">Wednesday, December 16, 2026</p>
              <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:42px;line-height:0.95;font-weight:normal;text-align:center;color:#1c140c;">The Good Paper</h1>
              <p style="margin:8px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.22em;text-transform:uppercase;text-align:center;color:#8b1e1e;">Weekly good news</p>
              <p style="margin:14px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.45;font-style:italic;text-align:center;color:#1c140c;">
                <span style="display:inline-block;">Traditional news asks what went worst.</span>
                <span style="display:inline-block;">This paper asks what went best.</span>
              </p>
              <p style="margin:16px 0 0;border-top:4px solid #1c140c;font-size:0;line-height:0;">&nbsp;</p>
              ${stories}
              <p style="margin:22px 0 0;border-top:4px solid #1c140c;font-size:0;line-height:0;">&nbsp;</p>
              <p style="margin:16px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.45;text-align:center;color:#1c140c;"><a href="${escapeHtml(ONLINE)}" style="color:#1c140c;">Read this issue online</a></p>
              <p style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:1.45;text-align:center;color:#3f342b;">You asked for The Good Paper. <a href="${escapeHtml(unsubscribe)}" style="color:#1c140c;">Unsubscribe</a></p>
              <p style="margin:8px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:12px;line-height:1.45;text-align:center;color:#3f342b;">${escapeHtml(unsubscribe)}</p>
              <p style="margin:14px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;text-align:center;color:#1c140c;">thegoodpaper.co</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderText(unsubscribe) {
  const lines = [
    "THE GOOD PAPER",
    "Weekly good news",
    "Wednesday, December 16, 2026",
    "Issue No. 1",
    "",
    "Traditional news asks what went worst.",
    "This paper asks what went best.",
    "",
  ];
  STORIES.forEach((story, index) => {
    if (index === 1) {
      lines.push("ALSO THIS WEEK");
      lines.push("");
    }
    lines.push(story.kicker.toUpperCase());
    lines.push(story.headline);
    lines.push("");
    lines.push(story.deck);
    lines.push("");
    lines.push(story.sourceLabel + ":");
    story.sources.forEach(([label, href]) => {
      lines.push(label);
      lines.push(href);
    });
    lines.push("");
  });
  lines.push("Read this issue online:");
  lines.push(ONLINE);
  lines.push("");
  lines.push("You asked for The Good Paper. Unsubscribe:");
  lines.push(unsubscribe);
  lines.push("");
  lines.push("thegoodpaper.co");
  return lines.join("\n");
}

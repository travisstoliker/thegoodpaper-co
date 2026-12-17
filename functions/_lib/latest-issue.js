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
    headline: "For the first time in nine years, a paralyzed man fed himself at Thanksgiving using a robotic arm controlled by a computer chip implanted in his brain",
    deck: "On December 8 Neuralink said the FDA approved a study of independent at-home use for participants in its CONVOY trial, with no engineers in the room. The implant reads the motor cortex and turns those signals into commands that move all seven joints at once, without switching modes.",
    sources: [
      ["Neuralink", "https://neuralink.com/updates/robotic-arm-embodiment/"],
      ["Inside BCI", "https://insidebci.com/news/2026-12-09-neuralink-robotic-arm-independent-home-use-fda-convoy/"],
    ],
    video: {
      label: "Watch the video",
      href: "https://www.youtube.com/watch?v=8cfnbMmMzY4",
    },
  },
  {
    kicker: "Driverless taxis",
    headline: "Driverless taxis with no safety monitor aboard have passed 15 million estimated driverless miles, caused zero injuries across their first 3.1 million measured miles, and run in 8 U.S. cities",
    deck: "Tesla's live fleet counter crossed 15 million estimated driverless miles on December 16, 2026. Across its first 3.1 million measured miles (3,112,541) driven with no safety monitor aboard, from January 22 to October 18, 2026, the safety report counts 0 people injured by a Robotaxi. Driverless taxis run in 8 U.S. cities: Austin, Dallas, Fort Worth, Houston, Miami, Orlando, San Antonio, and Tampa. Tesla's Cybercab opened to public riders in Miami on December 10.",
    sources: [
      ["Tesla Safety", "https://www.tesla.com/robotaxi/safety"],
      ["Tesla North", "https://teslanorth.com/2026/12/16/tesla-robotaxi-counter-15-million-estimated-miles/"],
      ["CBS Miami", "https://www.cbsnews.com/miami/news/tesla-cybercab-launch-miami-third-city-robotaxi-riders-county-officials-waymo/"],
    ],
  },
  {
    kicker: "Type 2 diabetes",
    headline: "A once-a-day pill already approved to help adults with obesity lose weight is now approved and on sale for type 2 diabetes, and in all five trials adults taking it had a meaningful drop in average blood sugar",
    deck: "Foundayo, Lilly's once-daily pill, was already approved in April 2026 to help adults with obesity lose weight. On December 11 it was approved for adults with type 2 diabetes, and Lilly said it is on sale. In all five trials, adults taking the once-daily pill had a meaningful drop in average blood sugar.",
    sources: [
      ["FDA", "https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-new-oral-glp-1-treatment-type-2-diabetes-mellitus"],
      ["Eli Lilly", "https://investor.lilly.com/news-releases/news-release-details/fda-approves-lillys-foundayo-orforglipron-once-daily-glp-1-pill"],
    ],
  },
  {
    kicker: "U.S. manufacturing",
    headline: "A computer assembled in Houston is now shipping, the first time that model has been assembled in the United States, and the new factory doubles the Houston site's footprint while Houston operations will create thousands of jobs",
    deck: "On December 15 Apple started shipping Mac minis assembled in Houston. This is the first time Apple has assembled the Mac mini in the United States. The new factory doubles the Houston site's footprint, and Apple's Houston operations will create thousands of jobs.",
    sources: [
      ["Apple", "https://www.apple.com/newsroom/2026/12/apple-begins-mac-mini-final-assembly-in-houston/"],
      ["CNBC", "https://www.cnbc.com/2026/12/15/apple-starts-shipping-first-us-made-mac-minis-from-houston.html"],
    ],
  },
  {
    kicker: "Multiple myeloma",
    headline: "Adults whose multiple myeloma has come back or has not responded to treatment can now receive a drug after as few as 1 earlier treatment, instead of at least 4, and at 18 months an estimated 69.8% had not seen their cancer worsen, versus 26.9% on the comparison treatments",
    deck: "On December 10 Tecvayli was approved for more adults with relapsed or refractory multiple myeloma. It can now be used after as few as 1 earlier treatment, instead of at least 4. In the trial, at 18 months an estimated 69.8% of patients on Tecvayli had not seen their cancer worsen, versus 26.9% on the comparison treatments.",
    sources: [
      ["FDA", "https://www.fda.gov/drugs/cancer-approvals/fda-approves-teclistamab-relapsed-or-refractory-multiple-myeloma"],
      ["OncLive", "https://www.onclive.com/view/fda-approves-teclistamab-for-early-r-r-myeloma"],
    ],
  },
  {
    kicker: "Cancer screening",
    headline: "The first approved blood test for adults 50 and older screens for many types of cancer at once, including pancreatic, ovarian, and liver cancer, which currently have no routine screening test",
    deck: "On December 15 the FDA approved Galleri, from GRAIL in Sunnyvale, California, the first approved blood test that screens for many types of cancer at once. It is for adults 50 and older, and it can look for cancers such as pancreatic, ovarian, and liver cancer, which currently have no routine screening test.",
    sources: [
      ["FDA", "https://www.fda.gov/news-events/press-announcements/first-fda-approval-multi-cancer-detection-blood-test-adults-aged-50-and-older"],
    ],
  },
  {
    kicker: "Kidney stones",
    headline: "The first commercial patients in the U.S. were treated by breaking up their kidney stones from outside the body, with no incision and no sedation or general anesthesia, while they stayed fully awake",
    deck: "On December 16 SonoMotion, a private company in San Mateo, California, said the first commercial patients in the U.S. were treated with Break Wave at UCI Health. It breaks up kidney stones from outside the body, with no incision and no sedation or general anesthesia, while the patient stays fully awake. The company says kidney stones affect about 1 in 10 Americans.",
    sources: [
      ["SonoMotion", "https://www.prnewswire.com/news-releases/first-commercial-patients-treated-with-sonomotions-anesthesia-free-kidney-stone-technology-at-uci-health-302968538.html"],
    ],
  },
  {
    kicker: "Sjogren's disease",
    headline: "For the first time, people with severe Sjogren's disease have an approved shot under the skin once every 4 weeks that lowers the immune cells that attack the body's own tissues, and in two large trials patients saw meaningful drops in disease activity across joints, lungs, kidneys, and nervous system",
    deck: "Until now, people with severe Sjogren's disease had no approved medicine targeting the disease itself, only ways to manage symptoms. Novartis's Khondaya, approved December 15 as a shot under the skin once every 4 weeks, lowers the immune cells that attack the body's own tissues, and in two large trials patients saw meaningful drops in disease activity across their joints, lungs, kidneys, and nervous system.",
    sources: [
      ["FDA", "https://www.fda.gov/news-events/press-announcements/fda-approves-first-treatment-severe-sjogrens-disease-chronic-autoimmune-condition"],
      ["Novartis", "https://www.novartis.com/news/media-releases/novartis-receives-fda-approval-khondaya-ianalumab-first-targeted-treatment-sjogrens-disease"],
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
    }).join(" · ");
    const video = story.video
      ? `<p style="margin:10px 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.65;color:#1c140c;"><a href="${escapeHtml(story.video.href)}" style="color:#1c140c;">${escapeHtml(story.video.label)}</a></p>`
      : "";
    const rule = index === 1
      ? `<p style="margin:28px 0 10px;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;text-align:center;color:#1c140c;">Also this week</p>`
      : "";
    return `${rule}
      <p style="margin:26px 0 6px;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8b1e1e;">${escapeHtml(story.kicker)}</p>
      <h2 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.25;font-weight:normal;color:#1c140c;">${escapeHtml(story.headline)}</h2>
      <p style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.65;color:#1c140c;">${escapeHtml(story.deck)}</p>
      ${video}
      <p style="margin:0 0 4px;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:1.5;color:#3f342b;">${links}</p>`;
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
    if (story.video) {
      lines.push(story.video.label + ": " + story.video.href);
      lines.push("");
    }
    story.sources.forEach(([label, href]) => {
      lines.push(label + " · " + href);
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

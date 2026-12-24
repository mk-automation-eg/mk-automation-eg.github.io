import { actionCopy, marioCopy } from "../copy/index.js";
import { lang } from "../page.js";
import { chatInput, chatMessages, mario, reply, scrollChat } from "./chat.js";
import { conversation } from "./state.js";

const LEAD_NEEDS = [
  "custom-software",
  "erp-odoo",
  "ai-agents",
  "business-automation",
  "web-mobile",
  "business-intelligence",
  "system-integration",
  "not-sure",
];

// a request the AI prepared: only a name and a phone number with enough digits, or a valid email, make it a request
export function parseLead(json) {
  let raw;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  const str = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  let phone = str(raw.phone, 30).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  let email = str(raw.email, 160);
  if (phone.replace(/\D/g, "").length < 8) {
    phone = "";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    email = "";
  }
  const lead = {
    name: str(raw.name, 120),
    company: str(raw.company, 160),
    phone,
    email,
    need: LEAD_NEEDS.includes(raw.need) ? raw.need : "not-sure",
    summary: str(raw.summary, 300),
  };
  if (lead.name.length < 2 || !(phone || email)) return null;
  if (lead.company.length < 2) {
    lead.company = lang === "ar" ? "مش مذكورة" : "Not given";
  }
  // what Mario learned in the chat, for the team: only what the visitor said, empty fields left out
  lead.brief = [
    ["Stage", raw.stage],
    ["Industry", raw.industry],
    ["Challenge", raw.challenge],
    ["Business impact", raw.impact],
    ["Current systems", raw.systems],
    ["First direction", raw.solution],
    ["Related case study", raw.case],
    ["Integrations", raw.integrations],
    ["Open questions", raw.pending],
    ["Timeline", raw.timeline],
    ["Role", raw.role],
    ["Solution confidence", raw.confidence],
  ]
    .map(([k, v]) => [k, str(v, 240)])
    .filter(([, v]) => v)
    .map(([k, v]) => k + ": " + v)
    .join("\n");
  return lead;
}

// Mario prepares the request from the chat; nothing is sent until the visitor confirms it, and only a confirmed
// delivery is reported as sent. Visitor details are only ever written as text.
export function showLeadCard(lead) {
  const text = actionCopy;
  const box = document.createElement("div");
  const list = document.createElement("dl");
  box.className = "mm mlead";
  box.append(
    Object.assign(document.createElement("p"), {
      textContent: text.check,
    }),
  );
  for (const [label, value] of [
    [text.name, lead.name],
    [text.company, lead.company],
    [text.phone, lead.phone],
    [text.email, lead.email],
    [text.need, lead.summary],
  ])
    if (value) {
      list.append(
        Object.assign(document.createElement("dt"), {
          textContent: label,
        }),
        Object.assign(document.createElement("dd"), {
          textContent: value,
        }),
      );
    }
  const row = document.createElement("div");
  const yes = document.createElement("button");
  const edit = document.createElement("button");
  row.className = "mrow";
  yes.type = edit.type = "button";
  yes.className = edit.className = "mchip";
  yes.textContent = text.send;
  edit.textContent = text.edit;
  row.append(yes, edit);
  box.append(list, row);
  chatMessages.appendChild(box);
  scrollChat();
  edit.onclick = () => {
    box.remove();
    reply(text.editMsg, []);
    chatInput.focus();
  };
  yes.onclick = async () => {
    yes.disabled = edit.disabled = true;
    row.remove();
    // sending can take a few seconds: Mario shows he is on it, the way he does while he thinks
    const dots = document.createElement("div");
    dots.className = "mm typing";
    dots.innerHTML = "<i></i><i></i><i></i>";
    chatMessages.appendChild(dots);
    scrollChat();
    const sent = await sendLead(lead);
    dots.remove();
    mkTrack(sent ? "mario-lead" : "mario-lead-failed");
    reply(
      sent ? text.sent(lead) : text.failed,
      sent
        ? [[marioCopy.menu, "n:start"]]
        : [
            ["WhatsApp", "wa"],
            [marioCopy.menu, "n:start"],
          ],
    );
  };
}

async function sendLead(lead) {
  const root = mario;
  const text = actionCopy;
  const said = conversation.history
    .filter((m) => m.role === "user")
    .map((m) => "- " + m.content)
    .join("\n");
  // the handoff summary Mario prepared for the team, then the visitor's own words
  const message = (lead.summary + (lead.brief ? "\n\n" + lead.brief : "") + "\n\n" + said).slice(0, 2900);
  const wait = () => (window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined);
  // both at once: the email to the team and the owner's admin list; either one arriving counts as sent
  const [form, own] = await Promise.allSettled([
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: root.dataset.form,
        subject: text.subject,
        from_name: "MK Automation website",
        name: lead.name,
        company: lead.company,
        phone: lead.phone,
        email: lead.email,
        solution: lead.need,
        message,
      }),
      signal: wait(),
    }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      return response.ok && (data.success === true || data.success === "true");
    }),
    fetch(new URL("lead", root.dataset.api), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: "mario",
        name: lead.name,
        company: lead.company,
        phone: lead.phone,
        email: lead.email,
        need: lead.need,
        message,
        details: "Mario chat " + conversation.id,
        page: location.pathname,
        lang: lang,
      }),
      signal: wait(),
    }).then((r) => r.ok),
  ]);
  return (form.status === "fulfilled" && form.value) || (own.status === "fulfilled" && own.value);
}

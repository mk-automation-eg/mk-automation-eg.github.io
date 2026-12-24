import { actionCopy, copy, linkLabels } from "../copy/index.js";
import { demoName } from "../demos/lab.js";
import { home, lang } from "../page.js";
import { chatMessages, mario, reply, scrollChat } from "./chat.js";
import { pulseTeamRow, updateWaLink } from "./contact.js";
import { guideToDemo } from "./guide.js";
import { parseLead, showLeadCard } from "./requests.js";
import { conversation } from "./state.js";

export async function askMario(api, question, voice) {
  if (conversation.answering) {
    reply(actionCopy.wait, []);
    return;
  }
  conversation.turn++;
  conversation.answering = true;
  conversation.history.push({
    role: "user",
    content: question.slice(0, 800),
  });
  while (conversation.history.length > 20) conversation.history.shift();
  const dots = document.createElement("div");
  dots.className = "mm typing";
  dots.innerHTML = "<i></i><i></i><i></i>";
  chatMessages.appendChild(dots);
  scrollChat();
  mario.classList.add("talk");
  let answer = "";
  let status = 0;
  try {
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 20000);
    const response = await fetch(api, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        v: 2,
        messages: conversation.history,
        lang: lang,
        conv: conversation.id,
        page: location.pathname,
        voice: !!voice,
      }),
      signal: abort.signal,
    });
    clearTimeout(timeout);
    status = response.status;
    const data = await response.json().catch(() => ({}));
    if (response.ok && typeof data.reply === "string") {
      answer = data.reply.trim();
    }
    // the Worker removed sensitive values (an ID, a card, a password...) from the question: the page keeps the
    // cleaned copy, so they are not sent again with the next message or in a request to the team
    if (response.ok && typeof data.q === "string" && conversation.history.length) {
      conversation.history[conversation.history.length - 1].content = data.q.slice(0, 800);
    }
  } catch {}
  const shown = parseReply(answer);
  // away from the home page the demo is another page: a button offers it, so the chat is not cut off
  if (!home && demoName(shown.go)) {
    shown.chips = [[copy.tryDemo + ": " + demoName(shown.go), "demo:" + shown.go]];
    shown.go = "";
  }
  dots.remove();
  mario.classList.remove("talk");
  conversation.answering = false;
  if (!shown.text) {
    // the question goes with the visitor to the form, so nothing they wrote is lost
    conversation.history.pop();
    conversation.lastQuestion = question;
    conversation.note = !conversation.note
      ? question
      : conversation.note.includes(question)
        ? conversation.note
        : conversation.note + "\n" + question;
    mkTrack("mario-ai-" + (status === 429 ? "busy" : "down"));
    reply(status === 429 ? actionCopy.busy : actionCopy.down, [
      [actionCopy.retry, "retry"],
      [copy.talk, "contact:-1"],
      ["WhatsApp", "wa"],
    ]);
    return;
  }
  conversation.history.push({
    role: "assistant",
    content: shown.text.slice(0, 800),
  });
  mkTrack("mario-ai-reply");
  // the conversation is the way forward: only an in-page demo becomes a button, nothing that leaves the chat for a form or page
  reply(
    shown.text,
    shown.chips.filter((c) => c[1].startsWith("demo:")),
  );
  updateWaLink(question);
  if (shown.team) {
    pulseTeamRow();
  }
  // after the reply has typed out, Mario takes the visitor to the demo, or shows the request to confirm
  if (shown.go) {
    setTimeout(() => guideToDemo(shown.go), 2600);
  } else if (shown.lead) setTimeout(() => showLeadCard(shown.lead), 2200);
}

function parseReply(reply) {
  const paths = [];
  let go = "";
  let lead = null;
  // the model sometimes writes these at the end of a sentence, or gives GO a page path: every one leaves the text,
  // and only known targets are acted on
  const text = reply
    // the whole request line leaves the text, even one cut short or not readable, so no details show as raw text
    .replace(/(^|[ \t])LEAD:[ \t]*(.*)$/gim, (_, before, json) => {
      if (json) {
        lead = lead || parseLead(json.trim());
      }
      return before;
    })
    .replace(/(^|[ \t])GO:[ \t]*(\S*)/gim, (_, before, target) => {
      if ((target = /^\/#demo-([a-z]+)$/.exec(target))) {
        go = go || target[1];
      }
      return before;
    })
    .replace(/(^|[ \t])SHOW:[ \t]*(.*)$/gim, (_, before, list) => {
      paths.push(...list.split(/[\s,]+/));
      return before;
    })
    .trim();
  const chips = [];
  const used = {};
  for (const path of paths) {
    if (path === "/pricing/" && !used.pricing) {
      chips.push([linkLabels.pricing, "go:" + (lang === "ar" ? "/ar" : "") + "/pricing/"]);
      used.pricing = 1;
      continue;
    }
    const match = /^\/(?:#demo-([a-z]+)|(projects|solutions)\/([a-z0-9-]+)\/?)$/.exec(path);
    const kind = match && (match[1] ? "demo" : match[2]);
    if (!kind || used[kind] || chips.length >= 2) continue;
    if (kind === "demo") {
      const name = demoName(match[1]);
      if (!name) continue;
      chips.push([copy.tryDemo + ": " + name, "demo:" + match[1]]);
    } else chips.push([linkLabels[kind], "go:" + (lang === "ar" ? "/ar" : "") + "/" + kind + "/" + match[3] + "/"]);
    used[kind] = 1;
  }
  return {
    text,
    chips: chips.slice(0, 3),
    go,
    lead,
    team:
      paths.some((p) => /^\/contact\/?$/.test(p)) ||
      (/الفريق|the team/i.test(text) && /واتساب|whatsapp|إيميل|email|مكالمة|\bcall\b/i.test(text)),
  };
}

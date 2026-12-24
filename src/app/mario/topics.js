import { copy, marioCopy } from "../copy/index.js";
import { reply, showTopic } from "./chat.js";
import { conversation } from "./state.js";

const normalise = (words) =>
  words
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي");

const WORD_CHARS = "a-z0-9\\u0621-\\u064A";

const topics = [
  ["loyalty", ["loyalty", "points", "rewards", "membership", "ولاء", "نقاط", "مكافآت", "مكافات", "عضوية"]],
  [
    "time",
    [
      "how long",
      "how much time",
      "timeline",
      "weeks",
      "duration",
      "deadline",
      "مدة",
      "المده",
      "وقت",
      "قد إيه",
      "قد ايه",
      "امتى",
      "إمتى",
      "هياخد",
    ],
  ],
  ["support", ["maintenance", "after launch", "support after", "دعم فني", "صيانة", "بعد التشغيل", "متابعة بعد"]],
  ["data", ["security", "secure", "privacy", "server", "hosting", "my data", "أمان", "خصوصية", "سيرفر", "استضافة", "بياناتي"]],
  ["where", ["where are you", "location", "address", "office", "cairo", "فين", "مكانكم", "عنوان", "مكتب", "القاهرة"]],
  ["price", ["price", "cost", "how much", "budget", "سعر", "اسعار", "تكلف", "كام", "بكام", "فلوس", "ميزاني"]],
  ["clinic", ["clinic", "doctor", "patient", "hospital", "عياد", "دكتور", "طبيب", "مريض", "مستشف"]],
  ["hr", ["hr", "payroll", "attendance", "salary", "employee", "موارد", "مرتب", "رواتب", "حضور", "بصم", "موظف"]],
  ["erp", ["erp", "odoo", "stock", "inventory", "factory", "manufactur", "retail", "أودو", "اودو", "مخزون", "مصنع", "مخزن", "فروع"]],
  ["cs", ["support", "customer service", "crm", "payment", "pay", "sales agent", "خدمة العملاء", "دعم", "دفع", "مبيعات"]],
  [
    "agents",
    [
      "whatsapp",
      "chatbot",
      "bot",
      "agent",
      "calls",
      "call center",
      "phone",
      "booking",
      "order",
      "واتس",
      "بوت",
      "ايجنت",
      "إيجنت",
      "مكالم",
      "تليفون",
      "حجز",
      "طلبات",
    ],
  ],
  ["web", ["website", "site", "app", "mobile", "موقع", "تطبيق", "ابلكيشن", "أبلكيشن", "موبايل"]],
  ["ai", ["ai", "artificial", "analysis", "dashboard", "ذكاء", "تحليل", "داشبورد"]],
  ["demo", ["demo", "try", "example", "ديمو", "جرب", "جرّب", "تجرب", "مثال"]],
  ["human", ["contact", "email", "talk", "human", "person", "call me", "تواصل", "ايميل", "إيميل", "أكلم", "اكلم", "حد"]],
  ["hello", ["hi", "hello", "hey", "اهلا", "أهلا", "السلام", "هاي", "مرحبا", "ازيك"]],
].map(([topic, keywords]) => [
  topic,
  keywords
    .map(normalise)
    .map((word) =>
      word.length <= 3
        ? ((short) =>
            /[\u0600-\u06FF]/.test(short)
              ? new RegExp("(^|[^" + WORD_CHARS + "])[وفبلك]?(?:ال|لل)?" + short + "($|[^" + WORD_CHARS + "])")
              : new RegExp("(^|[^" + WORD_CHARS + "])" + short + "(?:e?s)?($|[^" + WORD_CHARS + "])"))(word)
        : word,
    ),
]);

// Mario's built-in replies: keywords open a topic; anything else is kept for the contact page
export function scriptedReply(words) {
  const plain = normalise(words);
  const topic = topics.find(([, e]) => e.some((e) => (typeof e === "string" ? plain.includes(e) : e.test(plain))));
  if (topic) {
    showTopic(topic[0]);
  } else {
    conversation.note = conversation.note ? conversation.note + "\n" + words : words;
    reply(marioCopy.fallback, [
      [copy.talk, "contact:-1"],
      [marioCopy.menu, "n:start"],
    ]);
  }
}

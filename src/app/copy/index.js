// The texts of the page's own language, with every date in the demos counted from today
import { lang } from "../page.js";
import en from "./en/page.js";
import ar from "./ar/page.js";
import marioEn from "./en/mario.js";
import marioAr from "./ar/mario.js";
import businessEn from "./en/business.js";
import businessAr from "./ar/business.js";

const arabic = lang === "ar";
export const copy = arabic ? ar : en;
export const businessCopy = arabic ? businessAr : businessEn;
export const { mario: marioCopy, actions: actionCopy, voice: voiceCopy, links: linkLabels } = arabic ? marioAr : marioEn;

const locale = arabic ? "ar-EG-u-nu-latn" : "en-GB";
const daysAhead = (days) => new Date(Date.now() + days * 86400000);
const shortDay = (days, format = locale) => daysAhead(days).toLocaleDateString(format, { day: "numeric", month: "short" });
const swap = (value, pairs) => JSON.parse(pairs.reduce((text, [from, to]) => text.split(from).join(to), JSON.stringify(value)));

// Ask Odoo: due dates counted back from today, so overdue and not-due invoices stay true on any day
const { odoo } = copy.demo;
const daysLate = [34, 21, 12, -6, -10];
const longDay = (days) => daysAhead(days).toLocaleDateString(locale, { day: "numeric", month: "long" });
odoo.due = daysLate.map((days) => shortDay(-days));
odoo.n.o3.b = odoo.n.o3.b.map((line) => line.replace(/17 (October|أكتوبر)/, longDay(-daysLate[0])));

// booking and factory demos: real days from today, never a date in the past
const nextMonday = (8 - new Date().getDay()) % 7 || 7;
export const factoryReady = shortDay(nextMonday + 3, "en-GB");
export const factoryDue = shortDay(nextMonday + 6, "en-GB");
const weekday = daysAhead(2).toLocaleDateString(locale, { weekday: "long" });
const bookingDays = arabic
  ? [
      ["يوم الحد", "يوم " + weekday],
      ["الأحد", weekday],
    ]
  : [["Sunday", weekday]];
const factoryDays = arabic
  ? [
      ["6 ديسمبر", longDay(nextMonday + 6)],
      ["3 ديسمبر", longDay(nextMonday + 3)],
    ]
  : [
      ["6 Dec", shortDay(nextMonday + 6)],
      ["3 Dec", shortDay(nextMonday + 3)],
    ];
copy.demo.book = swap(copy.demo.book, bookingDays);
copy.demo.factory = swap(copy.demo.factory, factoryDays);
copy.demo.toasts.factory2 = swap(copy.demo.toasts.factory2, factoryDays);

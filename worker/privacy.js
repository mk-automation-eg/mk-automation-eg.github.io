// What leaves the Worker for an outside AI model, by class of data:
//   PUBLIC    our own published pages and records (the retrieved knowledge): sent as they are
//   BUSINESS  the visitor's business problem, figures and systems ("Odoo17", "3PL", "120 employees"): sent as written
//   PERSONAL  names, mobile numbers, emails, street addresses: replaced by a placeholder ([NAME_1], [PHONE_1],
//             [EMAIL_1], [ADDRESS]); the Worker puts the name, number and email back into the request line only
//   SENSITIVE national IDs, bank accounts (IBAN), card numbers, API keys and tokens, passwords, pasted tables of
//             records: removed before sending, never put back, never saved in the conversation, and the visitor is
//             told not to share them
// Detection keeps false positives low: a number is a phone only with 8 to 15 digits, an ID only with the Egyptian
// national-ID shape (century, valid month and day, governorate), a card only when its check digit is right.
const latin = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const digitsOf = (s) => latin(s).replace(/\D/g, '');
const luhn = (d) => { let s = 0; for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; } return s % 10 === 0; };
// 2YYMMDD... (born 1900s) or 3YYMMDD... (2000s), then the governorate code
const egyptianId = (d) => /^[23]\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(0[1-4]|1[1-9]|2[1-9]|3[1-5]|88)\d{5}$/.test(d);

const SENSITIVE = [
  ['SECRET', /\b(?:sk-(?:or-v1-|proj-|ant-)?[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[abprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,})/g],
  // the word stays, the value goes: "password: x", "الباسورد بتاعي x", "كلمة السر هي x"
  ['PASSWORD', /((?:\bpass(?:word|wd)?\b|\bpwd\b|كلمة\s*(?:ال)?سر|كلمه\s*(?:ال)?سر|ال?باسو?ورد|رمز\s*الدخول)\s*(?:is|هو|هي|بتاعي|بتاعتي|=|:)?\s*[:=]?\s*)(\S{4,})/gi, 2],
  ['IBAN', /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}(?:[ ]?[A-Z0-9]{1,4})?\b/g],
  ['NATIONAL_ID', /(?<!\d)\d{14}(?!\d)/g, 0, (m, ctx) => egyptianId(m) || /(?:رقم\s*(?:ال)?قومي|الرقم القومي|بطاق|national\s*id|\bID\b)/i.test(ctx)],
  ['CARD', /(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g, 0, (m) => digitsOf(m).length >= 13 && digitsOf(m).length <= 19 && luhn(digitsOf(m)) && !egyptianId(digitsOf(m))],
];
const EMAIL = /[^\s@<>()"'،,]+@[^\s@<>()"'،,]+\.[A-Za-z]{2,}/g;
// a run of digits with spaces, dashes, dots or brackets between them, 8 to 15 digits
const PHONE = /\+?\d[\d \-.()]{6,}\d/g;
const ADDRESS = /(?:\b\d{1,5}\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\s+(?:Street|St\.?|Road|Rd\.?|Avenue|Ave\.?)\b|(?:\d{1,5}\s*)?(?:شارع|ش\.)\s+[ء-ي]+(?:\s+[ء-ي]+)?\s*(?:رقم\s*)?\d{1,5}|(?:عمارة|عماره|برج)\s*(?:رقم\s*)?\d{1,5}[^\n،,.]{0,20}(?:شقة|شقه|الدور)\s*\d{1,3})/g;
// a pasted table of records (four or more lines with columns) is more than a question needs
const TABLE = /(?:^[^\n]*(?:\t|\||;)[^\n]*$\n?){4,}/gm;
const NAME_AR = /(?:اسمي|إسمي|اسمى)\s+([ء-ي]+(?:\s+[ء-ي]+){0,2})/g;
const NAME_EN = /\b(?:my name is|this is|i am|i'm)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/gi;
const NOT_NAME = /^(?:و|ورقمي|رقمي|وموبايلي|موبايلي|وايميلي|وإيميلي|ايميلي|إيميلي|من|في|ده|دا|ودي|وده|بس|يا|و?عندي|و?عايز|و?محتاج|looking|interested|trying|not|the|a|an|from|here|working|the|ceo|manager|owner|calling|writing|asking|sure|ok|okay|fine|new|good|glad|happy|sorry)$/i;
const SHORT_ANSWER = /^(?:تمام|ماشي|اوك|اوكي|ok|okay|yes|no|لا|لأ|اه|آه|ايوه|أيوه|شكرا|شكرًا|thanks|thank you|مش عارف|مفيش)$/i;
const TAG = /\[(?:PHONE|EMAIL|NAME)_\d+\]/g;

export const LABELS = {
  SECRET: { ar: 'مفتاح أو توكن', en: 'an API key or token' }, PASSWORD: { ar: 'كلمة سر', en: 'a password' },
  IBAN: { ar: 'رقم حساب بنكي', en: 'a bank account number' }, NATIONAL_ID: { ar: 'رقم قومي', en: 'a national ID number' },
  CARD: { ar: 'رقم كارت', en: 'a card number' }, TABLE: { ar: 'جدول بيانات', en: 'a table of records' },
};

// one conversation's redaction: messages for the model, and the ways back
export function redact(messages) {
  const real = new Map(), tags = new Map(), found = {};
  const tag = (value, kind) => {
    const key = kind === 'PHONE' ? digitsOf(value) : value.trim().toLowerCase();
    if (!tags.has(key)) {
      const t = `[${kind}_${[...tags.values()].filter((x) => x.startsWith(`[${kind}_`)).length + 1}]`;
      tags.set(key, t);
      real.set(t, value.trim());
    }
    found[kind] = (found[kind] || 0) + 1;
    return tags.get(key);
  };
  const hit = (kind) => { found[kind] = (found[kind] || 0) + 1; };
  // the sensitive classes only: what the conversation log may keep (contacts stay, the team needs them)
  const scrub = (text) => {
    let t = text.replace(TABLE, () => (hit('TABLE'), '[TABLE REMOVED]\n'));
    for (const [kind, re, group, ok] of SENSITIVE) {
      t = latin(t).replace(re, (m, ...rest) => {
        const at = rest[rest.length - 2];
        if (ok && !ok(group ? rest[group - 1] : m, t.slice(Math.max(0, at - 30), at))) return m;
        hit(kind);
        return group ? rest[0] + `[${kind} REMOVED]` : `[${kind} REMOVED]`;
      });
    }
    return t;
  };
  const hide = (text, prev = '') => {
    let t = scrub(text)
      .replace(EMAIL, (e) => tag(e, 'EMAIL'))
      .replace(PHONE, (p) => (digitsOf(p).length >= 8 && digitsOf(p).length <= 15 ? tag(p, 'PHONE') : p))
      .replace(ADDRESS, () => (hit('ADDRESS'), '[ADDRESS]'))
      .replace(NAME_AR, (m, n) => { const words = n.split(/\s+/); const k = words.findIndex((w) => NOT_NAME.test(w)); const name = (k < 0 ? words : words.slice(0, k)).join(' '); return name ? m.replace(name, tag(name, 'NAME')) : m; })
      .replace(NAME_EN, (m, n) => { const words = n.split(/\s+/); const k = words.findIndex((w) => NOT_NAME.test(w)); const name = (k < 0 ? words : words.slice(0, k)).join(' '); return name ? m.replace(name, tag(name, 'NAME')) : m; });
    // a short answer to "what is your name?" is the name
    const bare = t.trim();
    if (/اسم|name/i.test(prev) && /^[\p{L} ]{2,30}$/u.test(bare) && bare.split(/\s+/).length <= 3 && !SHORT_ANSWER.test(bare) && !TAG.test(bare)) t = tag(bare, 'NAME');
    TAG.lastIndex = 0;
    return t;
  };
  const out = messages.map((m, i) => ({ ...m, content: m.role === 'user' ? hide(m.content, i ? messages[i - 1].content : '') : hide(m.content) }));
  const sensitive = Object.keys(found).filter((k) => LABELS[k]);
  return {
    messages: out,
    hide: (t) => hide(t),
    // contacts and the name back, for the request line; sensitive values never come back
    show: (text) => (typeof text === 'string' ? text.replace(TAG, (t) => real.get(t) || t) : text),
    // what the conversation log keeps: the text without its sensitive values
    store: (text) => scrub(text),
    found, sensitive,
    lastSensitive: (() => { const last = [...messages].reverse().find((m) => m.role === 'user'); if (!last) return []; const r = redact.inner(last.content); return r; })(),
    size: real.size,
  };
}
// which sensitive classes one message holds (for the notice on this reply only)
redact.inner = (text) => {
  const kinds = new Set();
  let t = text;
  if (TABLE.test(t)) kinds.add('TABLE');
  TABLE.lastIndex = 0;
  for (const [kind, re, group, ok] of SENSITIVE) {
    for (const m of latin(t).matchAll(re)) {
      const v = group ? m[group] : m[0];
      if (!ok || ok(v, latin(t).slice(Math.max(0, m.index - 30), m.index))) kinds.add(kind);
    }
  }
  return [...kinds];
};
// the class of one text
export function classify(text) {
  if (redact.inner(text).length) return 'SENSITIVE';
  const r = redact([{ role: 'user', content: text }]);
  return r.size || r.found.ADDRESS ? 'PERSONAL' : 'BUSINESS';
}
export const contactMask = redact;

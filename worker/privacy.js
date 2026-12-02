// Contact details stay in the Worker: before a conversation goes to an outside AI model, every mobile number and email
// in it becomes a placeholder ([PHONE_1], [EMAIL_1]); the model copies the placeholder into its request line and the
// Worker puts the real value back in the reply. Names and the business discussion still go to the model.
const EMAIL = /[^\s@<>()"'،,]+@[^\s@<>()"'،,]+\.[A-Za-z]{2,}/g;
// a run of digits (Latin or Arabic-Indic) with spaces, dashes, dots or brackets between them, 8 digits or more
const PHONE = /\+?[\d٠-٩۰-۹][\d٠-٩۰-۹ \-.()]{6,}[\d٠-٩۰-۹]/g;
const digitsOf = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
const TAG = /\[(?:PHONE|EMAIL)_\d+\]/g;

export function contactMask(messages) {
  const real = new Map(), tags = new Map();
  const tag = (value, kind) => {
    const key = kind === 'PHONE' ? digitsOf(value) : value.toLowerCase();
    if (!tags.has(key)) {
      const t = `[${kind}_${[...tags.keys()].filter((k) => tags.get(k).startsWith(`[${kind}`)).length + 1}]`;
      tags.set(key, t);
      real.set(t, value.trim());
    }
    return tags.get(key);
  };
  const hide = (text) => text
    .replace(EMAIL, (e) => tag(e, 'EMAIL'))
    .replace(PHONE, (p) => (digitsOf(p).length >= 8 && digitsOf(p).length <= 15 ? tag(p, 'PHONE') : p));
  return {
    messages: messages.map((m) => ({ ...m, content: hide(m.content) })),
    hide,
    // a placeholder the model invented (one the visitor never gave) stays as it is, and the lead check refuses it
    show: (text) => (typeof text === 'string' ? text.replace(TAG, (t) => real.get(t) || t) : text),
    size: real.size,
  };
}

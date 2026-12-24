// A client's own page: a link such as /ar/#for=Company&do=factory shows the demos of its business
// in that company's name. Browsers never send the part after #, so the name stays in this browser unless the
// visitor sends the contact form.
const store = {
  read: (key) => {
    try {
      return sessionStorage.getItem(key) || "";
    } catch {
      return "";
    }
  },
  write: (key, value) => {
    try {
      sessionStorage.setItem(key, value);
    } catch {}
  },
};
const kinds = ["shops", "factory", "restaurant", "clinic", "office"];
const clean = (name) => name.replace(/\s+/g, " ").trim().slice(0, 32);
const escape = (words) => words.replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);

const link = new URLSearchParams(location.hash.slice(1));
const company = clean(link.get("for") || store.read("mkCompany"));
export const business = [link.get("do"), store.read("mkBusiness")].find((kind) => kinds.includes(kind)) || "";

// ready to go into HTML; empty without such a link
export const companyHtml = () => company && `<bdi>${escape(company)}</bdi>`;
export const withCompany = (template, fallback = "") => template.replace("{company}", () => companyHtml() || fallback);

export function startBusiness() {
  store.write("mkCompany", company);
  store.write("mkBusiness", business);
}

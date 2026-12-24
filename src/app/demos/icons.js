import { copy } from "../copy/index.js";

const iconPaths = {
  wa: '<path d="M4 5h16v11H9l-5 4z"/>',
  ai: '<rect x="5" y="7" width="14" height="11" rx="4"/><path d="M12 3v4M9.5 12.5h.01M14.5 12.5h.01"/>',
  erp: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  bell: '<path d="M12 3a5 5 0 0 0-5 5v4l-2 3h14l-2-3V8a5 5 0 0 0-5-5z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
  box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  app: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  finger:
    '<path d="M12 4a7 7 0 0 0-7 7v2M12 4a7 7 0 0 1 7 7v4M9 20c1-2 1.5-4 1.5-7a1.5 1.5 0 0 1 3 0c0 3-.5 5.5-1.5 8M8 11a4 4 0 0 1 8 0v2"/>',
  crm: '<circle cx="9" cy="9" r="3.5"/><path d="M3 20c.7-3.5 3.2-5.5 6-5.5s5.3 2 6 5.5"/><path d="M16 7h5M16 11h5M18 15h3"/>',
  pay: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  ops: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 11l2 2 4-4M8.5 17h7"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
};

export const icon = (name) => `<svg viewBox="0 0 24 24">${iconPaths[name]}</svg>`;

export const pipeline = (demoKey) =>
  `<div class="pipe">${copy.demo.pipes[demoKey].map(([iconName, label], index, all) => `<div class="pn"><span class="pi">${icon(iconName)}</span><small>${label}</small></div>${index < all.length - 1 ? '<i class="pl"></i>' : ""}`).join("")}</div>`;

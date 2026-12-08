// TODO(owner): approved client quotes and logos, and a photo of the founder for /about/ (T9)
// Client quotes and logos for the home page. They appear only once the owner supplies approved ones: with empty
// lists the page renders nothing at all, never an empty slot. Every entry needs the date the client approved it.
//   quotes: { text: { en, ar }, name: 'Full name', role: { en, ar }, approved: 'YYYY-MM-DD' }
//   logos:  { src: '/img/clients/name.svg', name: 'Company name', approved: 'YYYY-MM-DD' }
export default {
  quotes: [],
  logos: [],
};

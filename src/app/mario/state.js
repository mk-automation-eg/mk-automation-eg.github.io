// What the parts of Mario share about this visit's conversation
export const conversation = {
  // a random id per page visit groups one conversation on the admin page; it says nothing about the visitor
  id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2),
  history: [],
  answering: false,
  // which of Mario's messages is the latest: an older one still typing must not put its buttons over a newer reply
  turn: 0,
  lastQuestion: "",
  // what the visitor told Mario, for the contact form
  note: "",
  // the transcript of a voice question, until it is sent
  heardText: "",
  recorder: null,
  // while Mario points at a demo he stays on screen, even though the page scrolls down to it
  guideUntil: 0,
  // the same, for pointing only: a greeting does not keep him over the demos
  pointUntil: 0,
};

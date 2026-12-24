// English texts of the demos that are a chat: every line, reply button and the step it leads to
export default {
  mgr: {
    av: "M",
    name: "Mario",
    sub: "Your AI assistant · connected to the ERP",
    t0: 480,
    start: "m0",
    sysT: "Where the answer came from",
    logT: "Activity log",
    srcs: { sales: "Sales", stock: "Stock", hr: "HR", fc: "Forecast" },
    n: {
      m0: {
        b: [
          "Good morning, it's Mario. Yesterday in short:\nSales: 1.24M EGP, and this week is 6% up on last week\nAttendance: 422 of 436\nWater in Branch 4 is running low",
        ],
        fx: {
          s: ["sales", "hr", "stock"],
          l: ["sale.report · date = yesterday", "hr.attendance · today · 6 branches", "stock.quant · below reorder level"],
        },
        o: [
          ["Which branch did best?", "m1"],
          ["Why is water low in Branch 4?", "m2"],
          ["Who's on leave today?", "m3"],
        ],
      },
      m1: {
        b: ["Branch 3, with 312K EGP. Fresh produce there sold 14% more after Thursday's offer."],
        fx: { s: ["sales"], l: ["sale.report · yesterday · group by branch", "sale.report · branch 3 · by category"] },
        o: [
          ["Why is water low in Branch 4?", "m2"],
          ["Who's on leave today?", "m3"],
          ["Start over", "_reset"],
        ],
      },
      m2: {
        b: [
          "Water sales there doubled this week, and the last delivery came 60 cartons short. At this rate it runs out on Sunday.",
          "Want me to prepare a transfer from the warehouse?",
        ],
        fx: { s: ["stock", "fc"], l: ["stock.quant · water 1.5 L · branch 4 = 18", "forecast · 14-day sales rate → empty on Sunday"] },
        o: [
          ["Yes, prepare it", "m4"],
          ["Who's on leave today?", "m3"],
        ],
      },
      m4: {
        b: ["Done. Transfer WH/INT/00412 for 120 cartons is ready, and I asked the warehouse manager to confirm it."],
        fx: { s: ["stock"], notify: 1, l: ["stock.picking · internal transfer · draft", "notify · warehouse manager"] },
        o: [
          ["Which branch did best?", "m1"],
          ["Start over", "_reset"],
        ],
      },
      m3: {
        b: ["14 people: 9 on annual leave, 3 on sick leave and 2 on hourly permission. No branch manager is off today."],
        fx: { s: ["hr"], l: ["hr.leave · state = approved · today"] },
        o: [
          ["Which branch did best?", "m1"],
          ["Why is water low in Branch 4?", "m2"],
          ["Start over", "_reset"],
        ],
      },
    },
  },
  cs: {
    av: "HF",
    name: "HomeFix",
    sub: "Mario · AI agent",
    t0: 1110,
    start: "c0",
    payL: "Pay {amt} EGP",
    paying: "Processing…",
    paidL: "✓ Paid",
    crmT: "CRM · HomeFix",
    cust: "Ahmed Samir",
    phone: "+20 10• ••• 4471",
    src: "WhatsApp",
    stages: ["New", "Diagnosed", "Quoted", "Paid"],
    lab: ["Need", "Value", "Next step"],
    needs: { diag: "Washing machine · error E21", quote2: "Fridge part · RF-450" },
    vals: { quote: "650 to 850 EGP", quote2: "380 to 420 EGP", paid: "{amt} EGP · paid" },
    next: {
      init: "Understand the request",
      diag: "Waiting for the customer to check",
      quote: "Send the payment link",
      paid: "Follow up after delivery · tomorrow 2 PM",
      solved: "Check in tomorrow · 6 PM",
    },
    solvedTag: "Solved, no visit",
    n: {
      c0: {
        b: ["Hi, I'm Mario from HomeFix 👋 Tell me what's going on, or what you're looking for."],
        o: [
          ["My washing machine shows error E21", "c1"],
          ["I want to buy a spare part", "c6"],
        ],
      },
      c1: {
        b: [
          "E21 usually means the water isn't draining. Two quick checks first:\n1. Is the drain hose bent?\n2. Is the small filter at the bottom front blocked?",
        ],
        fx: "diag",
        o: [
          ["Checked both, still there", "c2"],
          ["That fixed it, thanks!", "c5"],
        ],
      },
      c2: {
        b: [
          "Then it's most likely the drain pump. For your model (WM-8KG) the pump is 650 EGP, and a technician can fit it tomorrow for 200 EGP.",
        ],
        fx: "quote",
        o: [
          ["Book the technician too", "c3", { amt: "850", what: "Pump and fitting" }],
          ["Just the part, please", "c3", { amt: "650", what: "Drain pump" }],
        ],
      },
      c3: { b: ["Done: {what}, {amt} EGP. Here is your payment link:"], pay: "c4", o: [] },
      c4: {
        b: ["Payment received, thank you! Order #HF-2291 is confirmed, and I'll check in with you afterwards."],
        fx: "paid",
        o: [["Start over", "_reset"]],
      },
      c5: {
        b: ["Great news! I've noted it on your account, and I'll check in tomorrow to make sure it keeps working."],
        fx: "solved",
        o: [["Start over", "_reset"]],
      },
      c6: {
        b: ["Sure. Which appliance and model?"],
        o: [
          ["Fridge · RF-450", "c7"],
          ["Washing machine · WM-8KG", "c2"],
        ],
      },
      c7: {
        b: ["For the RF-450, people usually need the door seal (420 EGP) or the thermostat (380 EGP). Which one?"],
        fx: "quote2",
        o: [
          ["Door seal", "c3", { amt: "420", what: "Door seal RF-450" }],
          ["Thermostat", "c3", { amt: "380", what: "Thermostat RF-450" }],
        ],
      },
    },
  },
  rest: {
    av: "GH",
    name: "Grill House",
    sub: "Replies instantly",
    t0: 1241,
    start: "r0",
    kitchen: "Kitchen screen",
    waiting: "Waiting for orders",
    meta: "WhatsApp · delivery to the saved address",
    total: "Total",
    st: ["New", "Preparing"],
    tickets: {
      o1: { items: ["2 × Chicken shawarma", "1 × Large fries"], total: "215 EGP" },
      o2: { items: ["2 × Chicken shawarma", "1 × Large fries", "1 × Mint lemonade"], total: "255 EGP" },
      o3: { items: ["1 × Beef burger", "1 × Mint lemonade"], total: "180 EGP" },
    },
    n: {
      r0: {
        b: ["Hi, I'm Mario, Grill House's assistant. What would you like today?"],
        o: [
          ["Show me the menu", "r1"],
          ["Same as last time", "r5"],
        ],
      },
      r1: {
        b: ["Here's tonight's menu:\nChicken shawarma · 85 EGP\nBeef burger · 140 EGP\nLarge fries · 45 EGP\nMint lemonade · 40 EGP"],
        o: [["2 shawarma and large fries", "r2"]],
      },
      r2: {
        b: ["2 chicken shawarma and 1 large fries, 215 EGP. Anything to drink?"],
        o: [
          ["Add a mint lemonade", "r3"],
          ["No, that's all", "r4"],
        ],
      },
      r3: { b: ["Added. 255 EGP in total. Same address as last time?"], o: [["Yes, same address", "d2"]] },
      r4: { b: ["215 EGP in total. Same address as last time?"], o: [["Yes, same address", "d1"]] },
      r5: { b: ["Last time you had a beef burger and a mint lemonade, 180 EGP. Same again?"], o: [["Yes please", "d3"]] },
      d1: { b: ["Done. Order #1042 is in the kitchen and should reach you in about 35 minutes."], fx: "o1", o: [["Start over", "_reset"]] },
      d2: { b: ["Done. Order #1042 is in the kitchen and should reach you in about 35 minutes."], fx: "o2", o: [["Start over", "_reset"]] },
      d3: { b: ["Done. Order #1042 is in the kitchen and should reach you in about 35 minutes."], fx: "o3", o: [["Start over", "_reset"]] },
    },
  },
  book: {
    av: "AC",
    name: "AutoCare",
    sub: "Replies instantly",
    t0: 675,
    start: "k0",
    calT: "Odoo calendar · bookings",
    cols: ["Tomorrow", "Sunday"],
    rows: ["10:00 AM", "12:30 PM", "4:00 PM"],
    busy: "Booked",
    newL: "New",
    hint: "Free slots come straight from this calendar.",
    saved: "Saved in Odoo · reminder scheduled for the evening before",
    n: {
      k0: {
        b: ["Hello, I'm Mario, AutoCare's booking assistant. What does your car need?"],
        o: [
          ["Oil change", "k1", { svc: "Oil change" }],
          ["Full check-up", "k1", { svc: "Full check-up" }],
          ["AC service", "k1", { svc: "AC service" }],
        ],
      },
      k1: {
        b: ["{svc}, sure. Which day suits you?"],
        o: [
          ["Tomorrow", "k2", { day: "tomorrow", di: 0 }],
          ["Sunday", "k3", { day: "on Sunday", di: 1 }],
        ],
      },
      k2: {
        b: ["These times are free tomorrow:"],
        o: [
          ["12:30 PM", "k4", { time: "12:30 PM", ti: 1 }],
          ["4:00 PM", "k4", { time: "4:00 PM", ti: 2 }],
        ],
      },
      k3: {
        b: ["These times are free on Sunday:"],
        o: [
          ["10:00 AM", "k4", { time: "10:00 AM", ti: 0 }],
          ["4:00 PM", "k4", { time: "4:00 PM", ti: 2 }],
        ],
      },
      k4: { b: ["Booked: {svc}, {day} at {time}. You'll get a reminder the evening before."], fx: "book", o: [["Book another", "_reset"]] },
    },
  },
  odoo: {
    av: "M",
    name: "Mario",
    sub: "AI assistant inside Odoo",
    t0: 630,
    start: "o0",
    invT: "Customer invoices",
    draft: "Draft ready",
    cols: ["Number", "Customer", "Due", "Amount (EGP)", "Status"],
    due: ["17 Oct", "30 Oct", "8 Nov", "28 Nov", "2 Dec"],
    st: { od: "Overdue · {d} days", nd: "Not due yet" },
    q0: "account.move · customer invoices",
    q: {
      ov: "account.move · out_invoice · not paid · due < today",
      top: "account.move · open invoices · group by partner",
      rem: "mail.compose.message · draft · INV/2026/0412",
    },
    n: {
      o0: {
        b: ["Hi, I'm Mario. What do you need today?"],
        o: [
          ["Which invoices are overdue?", "o1"],
          ["Who are my biggest customers right now?", "o2"],
        ],
      },
      o1: {
        b: ["3 invoices are overdue, 128,500 EGP in total. The oldest is INV/2026/0412 for Green Valley Farms, 34 days late."],
        fx: "ov",
        o: [
          ["Draft a reminder for the oldest", "o3"],
          ["Who are my biggest customers right now?", "o2"],
        ],
      },
      o2: {
        b: ["By open invoices: Horizon Trading with 51,000 EGP, Green Valley Farms with 46,000 EGP and Al Noor Pharmacy with 31,500 EGP."],
        fx: "top",
        o: [
          ["Which invoices are overdue?", "o1"],
          ["Start over", "_reset"],
        ],
      },
      o3: {
        b: [
          'Here\'s a draft for Green Valley Farms:\n"Hello, a quick reminder that invoice INV/2026/0412 for 46,000 EGP was due on 17 October. Could you let us know when to expect payment? Thank you."',
        ],
        fx: "rem",
        o: [["Start over", "_reset"]],
      },
    },
  },
};

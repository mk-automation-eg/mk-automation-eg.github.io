(() => {
  const e = matchMedia("(prefers-reduced-motion: reduce)").matches,
    t = (e) => document.querySelector(e),
    a = "201202853088",
    o = "__MAIL__",
    s = {
      en: {
        nav1: "Services",
        nav2: "AI",
        nav3: "Live demos",
        nav4: "MK Solutions",
        nav5: "About",
        talk: "Email us",
        langBtn: "ع",
        sample: "Sample data",
        h1: "Business systems with <em>AI built in.</em>",
        lead: "ERP and HR on Odoo, clinic systems, websites, Android and iPhone apps, and AI agents on WhatsApp and the phone. Every system we build can read its own numbers, answer your team in plain words and warn you before a small problem gets bigger.",
        sampleHero: "Cards show sample data",
        labCta: "Want to see one of these running on your own data?",
        solCta: "Ask about this template →",
        solAsk: (e) => `I'm interested in ${e}. `,
        aLang: "العربية",
        aClose: "Close",
        aSend: "Send",
        aDash: "HR dashboard with sample data",
        probBtn: "Tell us your problem",
        stMario: "Describe it to Mario",
        tryBtn: "Try the live demos",
        trust:
          "Running today at a retail chain, a manufacturer, a restaurant and service companies.",
        sH: "From a website to the ERP of a whole factory",
        sP: "Pick one thing or hand us the whole project. AI comes with every system, and you deal with the people who build it, from the first call to support.",
        v1h: "AI assistants on WhatsApp and phone",
        v1p: "They answer customers, take orders and bookings, and enter them in your system at any hour.",
        v2h: "Automation",
        v2p: "Reports, data entry and follow-ups that used to take hours now run on their own, and AI drafts the messages and summaries.",
        v3h: "AI analysis and dashboards",
        v3p: "A dashboard for every department, and an assistant that tells you what changed and why.",
        v4h: "ERP on Odoo",
        v4p: "Sales, stock, accounting and manufacturing in one system for multi-branch companies and factories. An AI assistant answers questions about your numbers.",
        v5h: "HR and payroll",
        v5p: "Fingerprint attendance, shifts, payroll and leave for every branch, with an AI summary of attendance every morning.",
        v7h: "Websites",
        v7p: "Arabic and English websites that load fast on any phone, with an AI assistant that answers your visitors, like Mario on this page.",
        v8h: "Android and iPhone apps",
        v8p: "Apps for Android, iPhone and the web, including loyalty apps with points and rewards, with AI inside when you need it.",
        act: "Create the transfer",
        actDone: "Transfer WH/INT/00412 created and sent to the warehouse",
        dTag: "Live demos",
        dH: "Try our systems yourself",
        dP: "Each demo works like the real system running at a client, with sample data. Tap the buttons and watch what happens inside the system.",
        solTag: "MK Solutions",
        solH: "Tested templates, fitted to how you work",
        solP: "Every business runs differently, so we never hand you software straight out of the box. Each solution starts from a template we've already built and tested at real clients, and then we shape it around your company. Think of a tailored suit: a proven pattern, cut to your size. It goes live only after it runs on your own data without errors.",
        sol1: "Sales, purchasing, stock, accounting and manufacturing for retail chains and factories.",
        sol1b: "Template · Odoo Community",
        sol2: "Fingerprint attendance, shifts, payroll, leave and hiring for every branch.",
        sol2b: "Template · Odoo 19 Community",
        sol5: "Bookings, patient files, doctors' schedules, HR and payroll for clinics, with AI that plans shifts from the bookings, so every patient is covered with the fewest staff.",
        sol5b: "Template · fully customizable",
        sol3: "AI assistants on WhatsApp, the phone and your website that take orders, bookings and questions, plus sales agents that take payment and update your CRM.",
        sol3b: "Connects to your system",
        sol4: "Dashboards and AI analysis that explain your numbers and warn you early.",
        sol4b: "Works on your own data",
        demoAsk: "Ask for a demo on your data",
        dTitle: "MK HR · all branches",
        dLive: "sample data",
        k1: "At work",
        k2: "Late today",
        k3: "On leave",
        names: [
          "Ahmed",
          "Mona",
          "Karim",
          "Sara",
          "Omar",
          "Nour",
          "Youssef",
          "Hana",
        ],
        branches: ["Branch 1", "Branch 2", "Head office", "Branch 3"],
        st: { ok: "On time", late: "Late", ot: "Overtime" },
        scan: "Try it: scan a fingerprint",
        scanNote: "Your scan shows up in the feed.",
        you: "You",
        hq: "Head office",
        oH: "ERP and HR on Odoo Community, fitted to your company",
        oP: "Odoo Community is open source, so there's no fee per user. We set it up around your branches, products, approvals and reports, bring your data over from Excel or your old system, and add AI on top.",
        o1b: "No fee per user",
        o1s: "Add staff and branches without paying for every new account.",
        o2b: "Your server, your data",
        o2s: "It runs on your own server or on a cloud you choose.",
        o3b: "Made for how you work",
        o3s: "Screens, reports, approvals and printouts changed to match your company, in Arabic and English.",
        o4b: "Grows with you",
        o4s: "Start with sales and stock, then add accounting, manufacturing, HR and payroll when you're ready.",
        abTag: "About us",
        abH: "Who's behind MK Automation",
        abName: "Marwan Khater",
        abRole: "Founder · AI Solutions Engineer",
        abPort: "Portfolio",
        ab1: "MK Automation is run by Marwan Khater, an AI solutions engineer. Before starting the company he built ERP and HR systems, WhatsApp and phone assistants, and AI tools inside Odoo for companies in Egypt, and all of them are still running at those companies today.",
        ab2: "His strength is the step most projects get wrong: turning what a manager describes in a meeting into a clear plan the team can build. He leads a small team of developers and takes part in every project, from the first meeting to launch.",
        abChips: [
          "Odoo 16 to 20",
          "Python",
          "AI agents",
          "Prompt engineering",
          "System architecture",
          "WhatsApp and voice",
        ],
        cTag: "Contact",
        cH: "Not sure what you need? Let's figure it out together.",
        cP: "Tell us what's slowing you down, even if it's only a feeling that things take too long. We'll reply with what we think the problem is and how we'd solve it.",
        fName: "Your name",
        fCompany: "Company (optional)",
        fPhone: "Phone (optional)",
        fNeed: "What do you need?",
        fProblem: "What's going on?",
        needs: [
          "Advice on a problem",
          "A new system",
          "Add AI to my system",
          "Automate a task",
          "Website or app",
          "Not sure yet",
        ],
        phProblem:
          "For example: our team spends two days every month preparing payroll from Excel sheets.",
        send: "Send by email",
        sendWa: "or message us on WhatsApp",
        fSmall:
          "Your email app opens with the message ready to send. If nothing opens, email us directly at",
        copy: "Copy",
        copied: "Copied",
        errProblem: "Tell us a little about the problem first.",
        subject: "Inquiry from the MK Automation website",
        msg: (e) =>
          `Hello MK Automation,\n\n${e.name ? "I'm " + e.name + (e.company ? " from " + e.company : "") + ".\n" : ""}${e.needs.length ? "I need: " + e.needs.join(", ") + ".\n" : ""}\n${e.problem}\n${e.phone ? "\nPhone: " + e.phone : ""}`,
        footWa: "WhatsApp",
        foot: "MK Automation · Cairo, Egypt · © 2026",
        odooNote:
          "Odoo is a trademark of Odoo S.A. MK Automation is an independent company.",
        demo: {
          tabs: {
            loyalty: "Loyalty app",
            hr: "HR & payroll",
            mgr: "Manager's assistant",
            cs: "Sales & support",
            rest: "Restaurant orders",
            book: "Bookings",
            clinic: "Clinics",
            phone: "Phone assistant",
            odoo: "Ask Odoo",
            retail: "Retail ERP",
            factory: "Factory ERP",
            apps: "Mobile apps",
          },
          under: "Under the hood",
          restart: "Start over",
          info: {
            mgr: {
              k: "Live with a management team",
              h: "The manager's assistant on WhatsApp",
              p: "A summary arrives every morning. Ask about sales, stock or staff and the answer comes from the live system. When a number looks wrong, it messages you first.",
              x: "WhatsApp Business API · AI model with read access to the ERP · scheduled summaries and threshold alerts",
            },
            cs: {
              k: "Sales and support agent",
              h: 'From "I have a problem" to paid, in one chat',
              p: "Customers tell Mario what's wrong or what they want. He asks the right questions, suggests the fix or the right part, takes the payment, registers the customer in the CRM and follows up afterwards.",
              x: "WhatsApp or website chat · AI with your catalogue and prices · CRM and payment links · scheduled follow-ups",
              also: "Also built for clinics, real estate, car service, online stores, schools and B2B sales.",
            },
            rest: {
              k: "Live at a restaurant",
              h: "Orders on WhatsApp, straight to the kitchen",
              p: "The assistant knows the menu and prices, remembers what regulars usually order and confirms the total before anything is cooked. Nobody types orders by hand anymore.",
              x: "WhatsApp Business API · AI model limited to the menu and prices · tickets pushed to the kitchen screen",
            },
            book: {
              k: "Live at a service company",
              h: "Bookings that land in the ERP",
              p: "Customers pick a service and a free slot in the chat. The booking appears in the Odoo calendar and a reminder goes out the evening before.",
              x: "Free slots read from Odoo in real time · booking written back to the calendar · scheduled reminders",
            },
            loyalty: {
              k: "Android · iPhone · loyalty",
              h: "A loyalty app that brings customers back",
              p: "Customers collect points every time they pay, see their rewards and get offers picked for them. The AI spots who stopped coming and sends them a reason to return.",
              x: "Android and iPhone app · points, tiers and rewards · connected to your POS or Odoo · AI offers and win-back campaigns",
            },
            hr: {
              k: "In use at 5 companies",
              h: "From the fingerprint to the net salary",
              p: "Attendance, permissions and advances go straight into each payslip, and the month is checked before anyone is paid. Open the flagged payslip, or approve a permission and recalculate to see the net change.",
              x: "Odoo Community · fingerprint devices · Labour Law 14 of 2025 · insurance and salary tax",
            },
            clinic: {
              k: "Clinic management",
              h: "Clinic bookings, staff and payroll, with AI shift planning",
              p: "Patients book online or on WhatsApp, every doctor sees their day, and HR and payroll run in the same system. The AI reads tomorrow's bookings and plans the shifts so every patient is covered with the fewest staff.",
              x: "Bookings and patient files · doctors' schedules · HR and payroll · AI shift planning from bookings",
            },
            phone: {
              k: "Live on a customer service line",
              h: "An assistant that answers the phone",
              p: "It picks up at any hour, understands Egyptian Arabic and English, finds the caller's order in the system and tells them where it is.",
              x: "Speech recognition and a natural voice · order lookup in the ERP · follow-up message on WhatsApp",
            },
            odoo: {
              k: "Odoo 16 module",
              h: "Ask Odoo in plain words",
              p: "Type a question the way you'd ask a colleague. The assistant finds the records, explains them and drafts the next step.",
              x: "Odoo module in Python · AI model with tool calls · reads invoices, sales and stock",
            },
            retail: {
              k: "Live at a retail chain",
              h: "Every branch's stock, with AI suggestions",
              p: "See what each branch holds and what's about to run out. The AI suggests what to move where, and one click turns that into transfers.",
              x: "Odoo Community · one company per branch · forecasts from sales · internal transfers",
            },
            factory: {
              k: "Live at a manufacturer",
              h: "Will this order be ready on time?",
              p: "Ask the AI whether an order can be delivered on time. It checks every material, spots what is short, orders it with your approval, plans production and tells you the ready date.",
              x: "Odoo Manufacturing · bills of materials · purchase requests · AI forecast on material use",
            },
            apps: {
              k: "Android · iPhone · web",
              h: "Apps people open every day",
              p: "A services marketplace and a ride booking app, in Arabic and English, where customers browse, book and follow their request. We build for Android, iPhone and the web, and add AI where it helps.",
              x: "Android and iPhone · Arabic and English · customer accounts · live request status",
            },
          },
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
                  l: [
                    "sale.report · date = yesterday",
                    "hr.attendance · today · 6 branches",
                    "stock.quant · below reorder level",
                  ],
                },
                o: [
                  ["Which branch did best?", "m1"],
                  ["Why is water low in Branch 4?", "m2"],
                  ["Who's on leave today?", "m3"],
                ],
              },
              m1: {
                b: [
                  "Branch 3, with 312K EGP. Fresh produce there sold 14% more after Thursday's offer.",
                ],
                fx: {
                  s: ["sales"],
                  l: [
                    "sale.report · yesterday · group by branch",
                    "sale.report · branch 3 · by category",
                  ],
                },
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
                fx: {
                  s: ["stock", "fc"],
                  l: [
                    "stock.quant · water 1.5 L · branch 4 = 18",
                    "forecast · 14-day sales rate → empty on Sunday",
                  ],
                },
                o: [
                  ["Yes, prepare it", "m4"],
                  ["Who's on leave today?", "m3"],
                ],
              },
              m4: {
                b: [
                  "Done. Transfer WH/INT/00412 for 120 cartons is ready, and I asked the warehouse manager to confirm it.",
                ],
                fx: {
                  s: ["stock"],
                  notify: 1,
                  l: [
                    "stock.picking · internal transfer · draft",
                    "notify · warehouse manager",
                  ],
                },
                o: [
                  ["Which branch did best?", "m1"],
                  ["Start over", "_reset"],
                ],
              },
              m3: {
                b: [
                  "14 people: 9 on annual leave, 3 on sick leave and 2 on hourly permission. No branch manager is off today.",
                ],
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
            needs: {
              diag: "Washing machine · error E21",
              quote2: "Fridge part · RF-450",
            },
            vals: {
              quote: "650 to 850 EGP",
              quote2: "380 to 420 EGP",
              paid: "{amt} EGP · paid",
            },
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
                b: [
                  "Hi, I'm Mario from HomeFix 👋 Tell me what's going on, or what you're looking for.",
                ],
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
                  [
                    "Book the technician too",
                    "c3",
                    { amt: "850", what: "Pump and fitting" },
                  ],
                  [
                    "Just the part, please",
                    "c3",
                    { amt: "650", what: "Drain pump" },
                  ],
                ],
              },
              c3: {
                b: ["Done: {what}, {amt} EGP. Here is your payment link:"],
                pay: "c4",
                o: [],
              },
              c4: {
                b: [
                  "Payment received, thank you! Order #HF-2291 is confirmed, and I'll check in with you afterwards.",
                ],
                fx: "paid",
                o: [["Start over", "_reset"]],
              },
              c5: {
                b: [
                  "Great news! I've noted it on your account, and I'll check in tomorrow to make sure it keeps working.",
                ],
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
                b: [
                  "For the RF-450, people usually need the door seal (420 EGP) or the thermostat (380 EGP). Which one?",
                ],
                fx: "quote2",
                o: [
                  ["Door seal", "c3", { amt: "420", what: "Door seal RF-450" }],
                  [
                    "Thermostat",
                    "c3",
                    { amt: "380", what: "Thermostat RF-450" },
                  ],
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
              o1: {
                items: ["2 × Chicken shawarma", "1 × Large fries"],
                total: "215 EGP",
              },
              o2: {
                items: [
                  "2 × Chicken shawarma",
                  "1 × Large fries",
                  "1 × Mint lemonade",
                ],
                total: "255 EGP",
              },
              o3: {
                items: ["1 × Beef burger", "1 × Mint lemonade"],
                total: "180 EGP",
              },
            },
            n: {
              r0: {
                b: [
                  "Hi, I'm Mario, Grill House's assistant. What would you like today?",
                ],
                o: [
                  ["Show me the menu", "r1"],
                  ["Same as last time", "r5"],
                ],
              },
              r1: {
                b: [
                  "Here's tonight's menu:\nChicken shawarma · 85 EGP\nBeef burger · 140 EGP\nLarge fries · 45 EGP\nMint lemonade · 40 EGP",
                ],
                o: [["2 shawarma and large fries", "r2"]],
              },
              r2: {
                b: [
                  "2 chicken shawarma and 1 large fries, 215 EGP. Anything to drink?",
                ],
                o: [
                  ["Add a mint lemonade", "r3"],
                  ["No, that's all", "r4"],
                ],
              },
              r3: {
                b: ["Added. 255 EGP in total. Same address as last time?"],
                o: [["Yes, same address", "d2"]],
              },
              r4: {
                b: ["215 EGP in total. Same address as last time?"],
                o: [["Yes, same address", "d1"]],
              },
              r5: {
                b: [
                  "Last time you had a beef burger and a mint lemonade, 180 EGP. Same again?",
                ],
                o: [["Yes please", "d3"]],
              },
              d1: {
                b: [
                  "Done. Order #1042 is in the kitchen and should reach you in about 35 minutes.",
                ],
                fx: "o1",
                o: [["Start over", "_reset"]],
              },
              d2: {
                b: [
                  "Done. Order #1042 is in the kitchen and should reach you in about 35 minutes.",
                ],
                fx: "o2",
                o: [["Start over", "_reset"]],
              },
              d3: {
                b: [
                  "Done. Order #1042 is in the kitchen and should reach you in about 35 minutes.",
                ],
                fx: "o3",
                o: [["Start over", "_reset"]],
              },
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
                b: [
                  "Hello, I'm Mario, AutoCare's booking assistant. What does your car need?",
                ],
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
              k4: {
                b: [
                  "Booked: {svc}, {day} at {time}. You'll get a reminder the evening before.",
                ],
                fx: "book",
                o: [["Book another", "_reset"]],
              },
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
                b: [
                  "3 invoices are overdue, 128,500 EGP in total. The oldest is INV/2026/0412 for Green Valley Farms, 34 days late.",
                ],
                fx: "ov",
                o: [
                  ["Draft a reminder for the oldest", "o3"],
                  ["Who are my biggest customers right now?", "o2"],
                ],
              },
              o2: {
                b: [
                  "By open invoices: Horizon Trading with 51,000 EGP, Green Valley Farms with 46,000 EGP and Al Noor Pharmacy with 31,500 EGP.",
                ],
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
          phone: {
            callName: "Customer service line",
            incoming: "Incoming call",
            live: "Mario is on the line",
            ended: "Call ended",
            play: "Play the call",
            again: "Play again",
            hint: "Press play to follow a sample call. The conversation appears here as it happens.",
            who: { ai: "Mario", c: "Customer" },
            sysT: "What the system did",
            empty: "Nothing yet. Start the call.",
            look: [
              ["Order", "A-2291"],
              ["Item", "Washing machine 8 kg"],
              ["Status", "Out for delivery"],
              ["Driver arrives in", "about 20 min"],
            ],
            wa: "WhatsApp sent: driver's name and number",
            lines: [
              [
                "ai",
                "Hello, this is Mario from customer service. How can I help?",
              ],
              [
                "c",
                "Hi, I ordered a washing machine on Sunday and it hasn't arrived yet.",
              ],
              ["ai", "Let me check. What's the order number?"],
              ["c", "A-2291."],
              [
                "ai",
                "Found it. It left the warehouse this morning and the driver is about 20 minutes away. Shall I send you his number on WhatsApp?",
                "look",
              ],
              ["c", "Yes, please."],
              [
                "ai",
                "Done, it's on your WhatsApp now. Anything else I can help with?",
                "wa",
              ],
            ],
          },
          retail: {
            k: ["Branches", "Running low", "Transfers today"],
            notes: [
              "Branch 4 runs out on Sunday",
              "Branch 2 runs out tomorrow",
              "Branch 3 runs out tomorrow",
            ],
            moved: "+{q} moved from the warehouse",
            title: "Stock by branch",
            cols: [
              "Product",
              "Warehouse",
              "Branch 1",
              "Branch 2",
              "Branch 3",
              "Branch 4",
            ],
            prods: [
              "Water 1.5 L × 6",
              "Rice 5 kg",
              "Cooking oil 1 L",
              "Sugar 1 kg",
            ],
            find: "Find what's running low",
            create: "Create 3 transfers",
            done: "Transfers created",
            aiT: "AI suggestion · based on the last 14 days of sales",
            ph: "Press the button and the AI checks every branch against its sales.",
            sugg: [
              "Move 120 cartons of water to Branch 4 (runs out on Sunday)",
              "Move 60 bags of rice to Branch 2 (runs out tomorrow)",
              "Move 80 bottles of oil to Branch 3 (runs out tomorrow)",
            ],
            doneT: "Done · 3 transfers sent to the warehouse",
          },
          factory: {
            title: "Order to delivery",
            ask: "Can we deliver on time? Ask the AI",
            order: "New order",
            orderD:
              "500 metal shelving units for Al Amal Stores, due Sunday 6 Dec",
            vq: "On time?",
            vwait: "Checking…",
            vwarn: "Paint is short",
            vok: "On time ✓",
            matT: "Materials",
            need: "needed",
            stock: "in stock",
            short: "short",
            enough: "enough",
            arriving: "arriving Monday",
            mats: [
              ["Steel sheet", 1250, 1400, "kg"],
              ["Powder paint", 40, 28, "kg"],
              ["Bolts", 8e3, 9500, "pcs"],
            ],
            aiShort:
              "Powder paint is 12 kg short. The usual supplier can deliver on Monday, before painting starts on Wednesday.",
            approve: "Order 12 kg of paint",
            approved: "Purchase order sent to the supplier",
            planT: "Production plan · Line 2",
            plan: [
              ["Cut and bend", "Mon and Tue"],
              ["Paint", "Wed"],
              ["Assemble and pack", "Thu"],
            ],
            run: "Start production",
            units: "units",
            delT: "Delivery",
            delWait: "Waiting for production",
            delOk: "Ready Thursday 3 Dec, before the Sunday 6 Dec deadline",
            again: "Run again",
          },
          ld: {
            brand: "Daily Market",
            hi: "Hi Ahmed",
            me: "Ahmed",
            tier: "Silver member",
            pts: "points",
            toGold: "{n} points to Gold",
            scan: "Scan to pay at the cashier",
            scanning: "Show this code to the cashier",
            paid: "Paid 350 EGP · +35 points",
            offerT: "Picked for you",
            offer:
              "You buy coffee most Saturdays. Get 20% off coffee this weekend.",
            save: "Save offer",
            saved: "Saved to your wallet ✓",
            rewards: "Rewards",
            rw: [
              ["Free coffee", 300],
              ["50 EGP voucher", 500],
              ["Free delivery", 200],
            ],
            dashT: "Loyalty dashboard",
            k: ["Members", "Visits this month", "Points given"],
            feedT: "Latest activity",
            feed: [
              ["Mona", "+22 points"],
              ["Karim", "Free coffee redeemed"],
              ["Sara", "+48 points"],
            ],
            winT: "AI insight",
            win: "312 customers have not visited in 30 days. Most of them used to buy fresh produce.",
            winBtn: "Send them a comeback offer",
            winDone: "Offer sent to 312 customers",
          },
          hrd: {
            pay: "Payroll",
            att: "Attendance and Time Off",
            menu: { att: "Attendance Days", slips: "Employee Payslips", run: "Monthly Payroll" },
            month: "November 2026",
            period: "Financial month, 26 October to 25 November 2026",
            runT: "Payroll November 2026",
            slipT: "Payslip",
            names: ["Youssef Magdy", "Tamer Saad", "Sara Nabil", "Omar Fathy", "Nour Khaled", "Mona Adel", "Mahmoud Ali", "Laila Hany", "Karim Hassan", "Heba Tarek", "Dina Ashraf", "Ahmed Samir"],
            sites: { op: "Operations", sa: "Sales", te: "Technology", hr: "Human Resources", fi: "Finance" },
            steps: ["Draft", "Computed", "Confirmed"],
            state: { wait: "Waiting", rev: "Needs review", done: "Done" },
            attCards: { late: "Lateness", punch: "Forgotten punch", absent: "Absent", perm: "On permission", all: "All" },
            slipCards: { wait: "Computed", rev: "Needs review", done: "Done", all: "All" },
            attCols: ["Employee", "Late (min)", "Forgot punch", "Absent", "Deducted"],
            slipCols: ["Employee", "Site", "Days", "Gross", "Insurance", "Tax", "Net", "Status"],
            kind: { late: "Late", punch: "Forgotten punch", absent: "Absent", perm: "On permission" },
            min: "min",
            none: "No deduction",
            ded: "Deducted: {n} day",
            clean: "No remarks this month",
            approve: "Approve permission",
            totals: ["Gross", "Deductions and advances", "Company tax and insurance", "Net to pay"],
            before: "Before confirming",
            checkCols: ["Check", "Result", "Who"],
            checks: ["No salary", "No contract start date", "No national ID", "Nothing or less to pay", "Penalties within 5 days' wage a month", "Flagged for review"],
            pass: "Passes",
            look: "Review",
            confirm: "Confirm payslips",
            recalc: "Recalculate",
            stale: "Attendance changed after the last calculation.",
            stop: "One payslip is flagged for review. Open it first:",
            confirmed: "12 payslips confirmed. The payroll sheet and the insurance and tax files are ready to export.",
            back: "All payslips",
            reviewed: "Mark as reviewed",
            why: "Flagged for review: a day's absence and three forgotten punches in one month.",
            slipTotals: ["Gross", "Total deductions", "Net pay"],
            tabs: { how: "How it was worked out", calc: "Salary computation" },
            file: "From the employee's file",
            fileRows: ["Site", "Period", "Days in the payroll month", "Daily wage", "Transport allowance"],
            span: "26 Oct to 25 Nov",
            cutLine: "{name}: {v} deducted this month.",
            cutBtn: "See why",
            reasonsT: "Why each deduction",
            noCuts: "No attendance deductions on this payslip.",
            reasons: {
              absent: ["No work was done that day and no leave was approved, so the day's wage is not due.", "Labour Law, Art. 1: the wage is for work"],
              late: ["Lateness no. {k} this month. Under this company's rules the first is a warning, the second a quarter of a day and the third half a day.", "Company rules, under Labour Law Arts. 137 and 138"],
              punch: ["Forgotten punch no. {k} this month. Under this company's rules the first is a warning, then a quarter of a day each time.", "Company rules, under Labour Law Arts. 137 and 138"],
            },
            limits: "Penalties this month: {p} of the 5 days allowed (Art. 143). The employee is told and heard before any penalty (Art. 141).",
            aiName: "Smart assistant",
            aiNote: "Press any line and the smart assistant explains it. In this demo the explanations are prepared in advance.",
            aiLaw: "Based on:",
            explain: [
              ["The basic wage in the employee's file. The daily wage comes from it: {basic} ÷ 30 = {day}.", "Labour Law 14 of 2025, Art. 2: a month is 30 days"],
              ["A fixed monthly allowance from the employee's file. Attendance deductions are worked out on the basic wage only, so they do not touch it.", "The employee's contract"],
              ["The employee's share is 11% of the insured wage: {insured} × 11% = {insurance}. The company pays its own share on top.", "Social Insurance Law 148 of 2019"],
              ["{days} days deducted ({why}) × a daily wage of {day} = {off}.", "Labour Law, Arts. 137, 141 and 143"],
              ["An instalment of the employee's advance: {advance}. The most that can be taken this month is 10% of the wage after insurance, {cap}, and no interest is charged.", "Labour Law, Art. 113"],
              ["{gross} gross, less {insurance} insurance, {off} attendance and {advance} advance = {net}.", "Labour Law, Art. 115: the employee is given a statement of the wage"],
              ["Worked out on the salary tax bands. In this sample the company pays it, so it does not reduce the net.", "Income Tax Law 91 of 2005"],
            ],
            noOff: "No attendance deductions this month, so nothing is taken here.",
            noAdvance: "The employee has no open advance, so nothing is taken here.",
            lines: ["Basic salary", "Transport allowance", "Social insurance, employee share", "Attendance deductions", "Advance instalment", "Net pay", "Income tax, paid by the company"],
          },
          apps: {
            caps: ["Services marketplace", "Ride booking"],
            hint: "Drag to turn the phone, tap to switch apps",
          },
          sound: "Sound",
          now: "now",
          tapSee: "Tap to see it in the system",
          pipes: {
            loyalty: [
              ["app", "App"],
              ["ai", "Mario"],
              ["crm", "CRM"],
              ["wa", "WhatsApp"],
            ],
            factory: [
              ["erp", "Order"],
              ["ai", "Mario"],
              ["box", "Stock"],
              ["bell", "Purchasing"],
            ],
            cs: [
              ["wa", "WhatsApp"],
              ["ai", "Mario"],
              ["crm", "CRM"],
              ["pay", "Payment"],
            ],
            rest: [
              ["wa", "WhatsApp"],
              ["ai", "Mario"],
              ["erp", "Kitchen"],
              ["bell", "Chef"],
            ],
            book: [
              ["wa", "WhatsApp"],
              ["ai", "Mario"],
              ["cal", "Odoo"],
              ["bell", "Technician"],
            ],
            mgr: [
              ["erp", "ERP"],
              ["ai", "Mario"],
              ["wa", "WhatsApp"],
              ["bell", "Manager"],
            ],
            phone: [
              ["call", "Call"],
              ["ai", "Mario"],
              ["erp", "ERP"],
              ["wa", "WhatsApp"],
            ],
            clinic: [
              ["cal", "Bookings"],
              ["ai", "Mario"],
              ["erp", "Rota"],
              ["wa", "Staff"],
            ],
            retail: [
              ["chart", "Sales"],
              ["ai", "Mario"],
              ["erp", "Transfers"],
              ["box", "Warehouse"],
            ],
          },
          toasts: {
            cs: ["Payment received", "{amt} EGP · order #HF-2291"],
            cs2: ["Follow-up scheduled", "Mario will check in tomorrow"],
            rest: ["New order #1042", "Kitchen screen · delivery"],
            book: ["New booking", "{svc} · {day} at {time}"],
            mgr: [
              "Warehouse manager",
              "Transfer WH/INT/00412 is waiting for you",
            ],
            odoo: ["Draft saved", "Reminder for INV/2026/0412 is ready"],
            phone: ["WhatsApp sent", "Driver's name and number"],
            clinic: ["Rota sent", "New shifts sent to 23 staff on WhatsApp"],
            retail: ["Warehouse", "3 transfers ready to pick"],
            factory1: [
              "Purchase order sent",
              "12 kg powder paint · arrives Monday",
            ],
            factory2: ["Order ready", "500 shelving units · Thursday 3 Dec"],
            loy: ["New purchase", "Ahmed · 350 EGP · +35 points"],
            loyWin: ["Campaign sent", "Comeback offer · 312 customers"],
          },
          clinic: {
            title: "Tomorrow at the clinic",
            k1: "Bookings tomorrow",
            k2: "Staff on shift",
            k3: "Bookings covered",
            bk: "bookings",
            lvls: ["busy", "quiet", "normal"],
            roles: ["Doctors", "Nurses", "Reception"],
            noChange: "No change",
            shifts: [
              "Morning · 9 to 1",
              "Afternoon · 1 to 5",
              "Evening · 5 to 9",
            ],
            plan: "Plan tomorrow with AI",
            apply: "Apply to the rota",
            applied: "Rota updated and sent to the staff on WhatsApp",
            ph: "Tomorrow has 88 bookings. Press the button and the AI works out how many doctors, nurses and receptionists each shift really needs.",
            aiT: "AI staffing plan",
            res: "7 fewer people on shift tomorrow, and every booking is still covered. The afternoon is the quietest, so one doctor and two nurses can take that shift off.",
          },
        },
      },
      ar: {
        nav1: "الخدمات",
        nav2: "الذكاء الاصطناعي",
        nav3: "جرّب بنفسك",
        nav4: "حلول MK",
        nav5: "من نحن",
        talk: "راسلنا",
        langBtn: "EN",
        sample: "بيانات تجريبية",
        h1: "أنظمة لشركتك <em>والذكاء الاصطناعي في قلبها.</em>",
        lead: "أنظمة ERP وموارد بشرية على Odoo، وأنظمة للعيادات، ومواقع إلكترونية، وتطبيقات أندرويد وآيفون، ومساعدون أذكياء على واتساب والهاتف. كل نظام نبنيه يقرأ أرقامه بنفسه، ويرد على فريقك بكلام بسيط، وينبهك قبل أن تكبر المشكلة.",
        sampleHero: "البطاقات ببيانات تجريبية",
        labCta: "تريد أن ترى أحد هذه الأنظمة يعمل على بياناتك؟",
        solCta: "اسأل عن هذا القالب ←",
        solAsk: (e) => `مهتم بـ ${e}. `,
        aLang: "English",
        aClose: "إغلاق",
        aSend: "إرسال",
        aDash: "لوحة الموارد البشرية ببيانات تجريبية",
        probBtn: "احكِ لنا مشكلتك",
        stMario: "اشرحها لماريو",
        tryBtn: "جرّب الأنظمة بنفسك",
        trust: "تعمل الآن في سلسلة متاجر ومصنع ومطعم وشركات خدمات.",
        sH: "من موقع إلكتروني إلى نظام ERP لمصنع كامل",
        sP: "اختر خدمة واحدة أو سلّمنا المشروع كله. الذكاء الاصطناعي جزء من كل نظام، وتتعامل مباشرة مع الفريق الذي يبنيه، من أول مكالمة حتى الدعم بعد التشغيل.",
        v1h: "مساعدون أذكياء على واتساب والهاتف",
        v1p: "يردّون على عملائك، ويستقبلون الطلبات والحجوزات، ويسجّلونها في نظامك على مدار الساعة.",
        v2h: "أتمتة المهام",
        v2p: "التقارير وإدخال البيانات والمتابعات التي كانت تأخذ ساعات أصبحت تعمل تلقائياً، والذكاء الاصطناعي يكتب الرسائل والملخصات.",
        v3h: "تحليل ذكي ولوحات متابعة",
        v3p: "لوحة لكل قسم، ومساعد يشرح لك ما تغيّر ولماذا.",
        v4h: "أنظمة ERP على Odoo",
        v4p: "المبيعات والمخزون والحسابات والتصنيع في نظام واحد للشركات متعددة الفروع وللمصانع، ومعه مساعد ذكي يجيب عن أسئلتك عن الأرقام.",
        v5h: "الموارد البشرية والرواتب",
        v5p: "الحضور بالبصمة والورديات والرواتب والإجازات لكل الفروع، مع ملخص ذكي للحضور كل صباح.",
        v7h: "المواقع الإلكترونية",
        v7p: "مواقع باللغتين العربية والإنجليزية تفتح بسرعة على أي هاتف، ومعها مساعد ذكي يرد على زوارك، مثل ماريو في هذه الصفحة.",
        v8h: "تطبيقات أندرويد وآيفون",
        v8p: "تطبيقات لأندرويد وآيفون والويب، منها تطبيقات الولاء بالنقاط والمكافآت، مع ذكاء اصطناعي عند الحاجة.",
        act: "أنشئ أمر التحويل",
        actDone: "تم إنشاء التحويل WH/INT/00412 وإرساله للمخزن",
        dTag: "عروض حيّة",
        dH: "جرّب أنظمتنا بنفسك",
        dP: "كل عرض تجريبي هنا يعمل مثل النظام الحقيقي الموجود عند العميل، لكن ببيانات تجريبية. اضغط الأزرار وشاهد ما يحدث داخل النظام.",
        solTag: "حلول MK",
        solH: "قوالب مجرّبة، نفصّلها على طريقة عملك",
        solP: "كل شركة لها طريقتها، لذلك لا نسلّمك برنامجاً جاهزاً كما هو. كل حل يبدأ من قالب بنيناه وجرّبناه عند عملاء حقيقيين، ثم نفصّله على شركتك، كما تُفصَّل البدلة من تصميم مجرّب على مقاس صاحبها. ولا يبدأ التشغيل إلا بعد أن يعمل على بياناتك دون أخطاء.",
        sol1: "المبيعات والمشتريات والمخزون والحسابات والتصنيع لسلاسل المتاجر والمصانع.",
        sol1b: "قالب · Odoo Community",
        sol2: "الحضور بالبصمة والورديات والرواتب والإجازات والتوظيف لكل الفروع.",
        sol2b: "قالب · Odoo 19 Community",
        sol5: "الحجوزات وملفات المرضى وجداول الأطباء والموارد البشرية والرواتب للعيادات، مع ذكاء اصطناعي يخطط الورديات حسب الحجوزات لتغطية كل المرضى بأقل عدد من الموظفين.",
        sol5b: "قالب · قابل للتخصيص بالكامل",
        sol3: "مساعدون أذكياء على واتساب والهاتف وموقعك يستقبلون الطلبات والحجوزات والأسئلة، ووكلاء مبيعات يستلمون الدفع ويحدّثون الـ CRM.",
        sol3b: "يرتبط بنظامك",
        sol4: "لوحات متابعة وتحليل ذكي يشرح أرقامك وينبهك مبكراً.",
        sol4b: "يعمل على بياناتك",
        demoAsk: "اطلب عرضاً على بياناتك",
        dTitle: "MK HR · كل الفروع",
        dLive: "بيانات تجريبية",
        k1: "في العمل",
        k2: "متأخرون اليوم",
        k3: "في إجازة",
        names: ["أحمد", "منى", "كريم", "سارة", "عمر", "نور", "يوسف", "هنا"],
        branches: ["فرع 1", "فرع 2", "المقر الرئيسي", "فرع 3"],
        st: { ok: "في الموعد", late: "متأخر", ot: "إضافي" },
        scan: "جرّبها: سجّل بصمة",
        scanNote: "ستظهر بصمتك في القائمة.",
        you: "أنت",
        hq: "المقر الرئيسي",
        oH: "أنظمة ERP وموارد بشرية على Odoo Community، مفصّلة على شركتك",
        oP: "Odoo Community مفتوح المصدر، فلا توجد رسوم على كل مستخدم. نضبطه على فروعك ومنتجاتك وموافقاتك وتقاريرك، وننقل بياناتك من Excel أو من نظامك القديم، ونضيف الذكاء الاصطناعي فوقه.",
        o1b: "بلا رسوم على كل مستخدم",
        o1s: "أضف موظفين وفروعاً دون أن تدفع عن كل حساب جديد.",
        o2b: "سيرفرك وبياناتك",
        o2s: "يعمل على سيرفرك الخاص أو على سحابة تختارها.",
        o3b: "على مقاس شركتك",
        o3s: "نعدّل الشاشات والتقارير والموافقات والمطبوعات لتناسب شركتك، بالعربي والإنجليزي.",
        o4b: "يكبر معك",
        o4s: "ابدأ بالمبيعات والمخزون، ثم أضف الحسابات والتصنيع والموارد البشرية والرواتب وقتما تريد.",
        abTag: "من نحن",
        abH: "من وراء MK Automation",
        abName: "مروان خاطر",
        abRole: "المؤسس · مهندس حلول ذكاء اصطناعي",
        abPort: "معرض الأعمال",
        ab1: "يدير مروان خاطر شركة MK Automation، وهو مهندس حلول ذكاء اصطناعي. قبل تأسيس الشركة بنى أنظمة ERP وموارد بشرية، ومساعدين على واتساب والهاتف، وأدوات ذكاء اصطناعي داخل Odoo لشركات في مصر، وكلها ما زالت تعمل لدى هذه الشركات.",
        ab2: "أكثر ما يتقنه هو الخطوة التي تتعثر فيها معظم المشاريع: تحويل ما يشرحه المدير في اجتماع إلى خطة واضحة يستطيع الفريق تنفيذها. يقود فريقاً صغيراً من المطورين، ويشارك في كل مشروع من أول اجتماع حتى التشغيل.",
        abChips: [
          "Odoo من 16 إلى 20",
          "Python",
          "وكلاء ذكاء اصطناعي",
          "هندسة الأوامر",
          "تصميم الأنظمة",
          "واتساب والمكالمات",
        ],
        cTag: "تواصل معنا",
        cH: "لست متأكداً مما تحتاجه؟ لنفكر فيه معاً.",
        cP: "أخبرنا بما يعطّل عملك، حتى لو كان مجرد إحساس بأن العمل يأخذ وقتاً أطول من اللازم. سنرد عليك ونوضح أين نرى المشكلة وكيف سنحلها.",
        fName: "اسمك",
        fCompany: "الشركة (اختياري)",
        fPhone: "رقم الموبايل (اختياري)",
        fNeed: "محتاج إيه؟",
        fProblem: "ما الذي يحدث؟",
        needs: [
          "استشارة في مشكلة",
          "نظام جديد",
          "إضافة ذكاء اصطناعي لنظامي",
          "أتمتة مهمة",
          "موقع أو تطبيق",
          "لسه مش متأكد",
        ],
        phProblem:
          "مثلاً: يقضي فريقنا يومين كل شهر في تجهيز الرواتب من جداول Excel.",
        send: "ابعتها بالإيميل",
        sendWa: "أو كلّمنا على واتساب",
        fSmall:
          "هيفتح تطبيق الإيميل والرسالة جاهزة للإرسال. ولو ما فتحش، ابعتلنا على",
        copy: "نسخ",
        copied: "تم النسخ",
        errProblem: "اكتب لنا قليلاً عن المشكلة أولاً.",
        subject: "استفسار من موقع MK Automation",
        msg: (e) =>
          `أهلاً MK Automation،\n\n${e.name ? "أنا " + e.name + (e.company ? " من " + e.company : "") + ".\n" : ""}${e.needs.length ? "محتاج: " + e.needs.join("، ") + ".\n" : ""}\n${e.problem}\n${e.phone ? "\nرقم الموبايل: " + e.phone : ""}`,
        footWa: "واتساب",
        foot: "MK Automation · القاهرة، مصر · © 2026",
        odooNote:
          "<bdi>Odoo</bdi> علامة تجارية مملوكة لشركة <bdi>Odoo S.A.</bdi>، و<bdi>MK Automation</bdi> شركة مستقلة.",
        demo: {
          tabs: {
            loyalty: "تطبيق الولاء",
            hr: "الموارد البشرية والرواتب",
            mgr: "مساعد المدير",
            cs: "المبيعات والدعم",
            rest: "طلبات المطعم",
            book: "الحجوزات",
            clinic: "العيادات",
            phone: "المساعد الهاتفي",
            odoo: "اسأل Odoo",
            retail: "ERP التجزئة",
            factory: "ERP المصانع",
            apps: "تطبيقات الموبايل",
          },
          under: "من الداخل",
          restart: "ابدأ من جديد",
          info: {
            mgr: {
              k: "يعمل مع فريق إدارة",
              h: "مساعد المدير على واتساب",
              p: "يصلك ملخص كل صباح. اسأله عن المبيعات أو المخزون أو الموظفين وتأتيك الإجابة من النظام مباشرة، وإذا ظهر رقم غير طبيعي يراسلك هو أولاً.",
              x: "WhatsApp Business API · نموذج ذكاء اصطناعي متصل ببيانات الـ ERP · ملخصات مجدولة وتنبيهات عند تجاوز الحدود",
            },
            cs: {
              k: "وكيل مبيعات وخدمة عملاء",
              h: "من «عندي مشكلة» حتى الدفع، في محادثة واحدة",
              p: "يحكي العميل لماريو مشكلته أو ما يريده، فيسأله الأسئلة الصحيحة، ويقترح الحل أو قطعة الغيار المناسبة، ويستلم الدفع، ويسجل العميل في الـ CRM، ثم يتابع معه بعد ذلك.",
              x: "واتساب أو شات الموقع · ذكاء اصطناعي يعرف كتالوجك وأسعارك · CRM وروابط دفع · متابعة مجدولة",
              also: "نبنيه أيضاً للعيادات والعقارات وصيانة السيارات والمتاجر الإلكترونية والمدارس ومبيعات الشركات.",
            },
            rest: {
              k: "يعمل في مطعم",
              h: "الطلب على واتساب يصل للمطبخ مباشرة",
              p: "المساعد يعرف المنيو والأسعار، ويتذكر طلبات العملاء الدائمين، ويؤكد الإجمالي قبل بدء التحضير. لم يعد أحد يكتب الطلبات بيده.",
              x: "WhatsApp Business API · ذكاء اصطناعي مقيّد بالمنيو والأسعار · الطلب يصل لشاشة المطبخ",
            },
            book: {
              k: "يعمل في شركة خدمات",
              h: "حجوزات تدخل نظام الـ ERP مباشرة",
              p: "يختار العميل الخدمة والموعد المتاح من المحادثة، فيظهر الحجز في تقويم Odoo ويصله تذكير في المساء السابق.",
              x: "قراءة المواعيد المتاحة من Odoo لحظياً · تسجيل الحجز في التقويم · تذكيرات مجدولة",
            },
            loyalty: {
              k: "أندرويد · آيفون · ولاء",
              h: "تطبيق ولاء يُرجع العملاء",
              p: "يجمع العميل نقاطاً مع كل عملية دفع، ويرى مكافآته، وتصله عروض مختارة له. والذكاء الاصطناعي يلاحظ من توقف عن الزيارة ويرسل له سبباً ليعود.",
              x: "تطبيق أندرويد وآيفون · نقاط ومستويات ومكافآت · متصل بنقاط البيع أو Odoo · عروض ذكية وحملات لاستعادة العملاء",
            },
            hr: {
              k: "مطبّق في 5 شركات",
              h: "من البصمة إلى صافي المرتب",
              p: "الحضور والأذونات والسلف تدخل في إيصال كل موظف مباشرة، والشهر يُراجَع قبل الصرف. افتح الإيصال الذي يحتاج مراجعة، أو اعتمد إذناً وأعد الحساب وشاهد الصافي يتغير.",
              x: "Odoo Community · أجهزة البصمة · قانون العمل 14 لسنة 2025 · التأمينات وضريبة المرتبات",
            },
            clinic: {
              k: "إدارة العيادات",
              h: "الحجوزات والموظفون والرواتب في العيادة، مع تخطيط ذكي للورديات",
              p: "يحجز المريض عبر الإنترنت أو على واتساب، ويرى كل طبيب جدول يومه، والموارد البشرية والرواتب في النظام نفسه. والذكاء الاصطناعي يقرأ حجوزات الغد ويخطط الورديات لتغطي كل المرضى بأقل عدد من الموظفين.",
              x: "الحجوزات وملفات المرضى · جداول الأطباء · الموارد البشرية والرواتب · تخطيط ذكي للورديات من الحجوزات",
            },
            phone: {
              k: "يعمل على خط خدمة العملاء",
              h: "مساعد يرد على الهاتف",
              p: "يرد في أي ساعة، ويفهم العامية المصرية والإنجليزية، ويجد طلب المتصل في النظام ويخبره أين وصل.",
              x: "التعرّف على الكلام وصوت طبيعي · البحث عن الطلب في الـ ERP · رسالة متابعة على واتساب",
            },
            odoo: {
              k: "موديول على Odoo 16",
              h: "اسأل Odoo بكلامك العادي",
              p: "اكتب سؤالك كأنك تسأل زميلاً. المساعد يجد السجلات ويشرحها ويجهّز الخطوة التالية.",
              x: "موديول Odoo بلغة Python · نموذج ذكاء اصطناعي يستدعي أدوات · يقرأ الفواتير والمبيعات والمخزون",
            },
            retail: {
              k: "يعمل في سلسلة متاجر",
              h: "مخزون كل الفروع، مع اقتراحات ذكية",
              p: "اعرف ما في كل فرع وما على وشك النفاد. الذكاء الاصطناعي يقترح ما يُنقل وإلى أين، وبضغطة واحدة يتحول الاقتراح إلى أوامر تحويل.",
              x: "Odoo Community · شركة مستقلة لكل فرع · توقعات من المبيعات · تحويلات داخلية",
            },
            factory: {
              k: "يعمل في مصنع",
              h: "هل سيكون الطلب جاهزاً في موعده؟",
              p: "اسأل الذكاء الاصطناعي هل يمكن تسليم الطلب في موعده. فهو يراجع كل الخامات، ويكتشف الناقص، ويطلبه بموافقتك، ويخطط الإنتاج، ويخبرك بموعد الجاهزية.",
              x: "Odoo Manufacturing · قوائم المكونات · طلبات الشراء · توقع ذكي لاستهلاك الخامات",
            },
            apps: {
              k: "أندرويد · آيفون · ويب",
              h: "تطبيقات يفتحها الناس كل يوم",
              p: "تطبيق لسوق الخدمات وتطبيق لطلب الرحلات، بالعربي والإنجليزي، يتصفح فيهما العميل ويحجز ويتابع طلبه. نبني لأندرويد وآيفون والويب، ونضيف الذكاء الاصطناعي حيث يفيد.",
              x: "أندرويد وآيفون · عربي وإنجليزي · حسابات للعملاء · متابعة حالة الطلب",
            },
          },
          mgr: {
            av: "M",
            name: "ماريو",
            sub: "مساعدك الذكي · متصل بنظامك",
            t0: 480,
            start: "m0",
            sysT: "مصدر الإجابة",
            logT: "سجل العمليات",
            srcs: {
              sales: "المبيعات",
              stock: "المخزون",
              hr: "الموارد البشرية",
              fc: "التوقعات",
            },
            n: {
              m0: {
                b: [
                  "صباح الخير، معاك ماريو. ملخص امبارح:\nالمبيعات: 1.24 مليون جنيه، والأسبوع ده أعلى 6% من اللي قبله\nالحضور: 422 من 436\nالمياه في فرع 4 قربت تخلص",
                ],
                fx: {
                  s: ["sales", "hr", "stock"],
                  l: [
                    "sale.report · date = yesterday",
                    "hr.attendance · today · 6 branches",
                    "stock.quant · below reorder level",
                  ],
                },
                o: [
                  ["أنهي فرع كان الأحسن؟", "m1"],
                  ["ليه المياه قليلة في فرع 4؟", "m2"],
                  ["مين واخد إجازة النهارده؟", "m3"],
                ],
              },
              m1: {
                b: [
                  "فرع 3، بمبيعات 312 ألف جنيه. مبيعات الخضار والفاكهة هناك زادت 14% بعد عرض الخميس.",
                ],
                fx: {
                  s: ["sales"],
                  l: [
                    "sale.report · yesterday · group by branch",
                    "sale.report · branch 3 · by category",
                  ],
                },
                o: [
                  ["ليه المياه قليلة في فرع 4؟", "m2"],
                  ["مين واخد إجازة النهارده؟", "m3"],
                  ["ابدأ من جديد", "_reset"],
                ],
              },
              m2: {
                b: [
                  "مبيعات المياه هناك اتضاعفت الأسبوع ده، وآخر توريد كان ناقص 60 كرتونة. بالمعدل ده هتخلص يوم الحد.",
                  "أجهزلك تحويل من المخزن؟",
                ],
                fx: {
                  s: ["stock", "fc"],
                  l: [
                    "stock.quant · water 1.5 L · branch 4 = 18",
                    "forecast · 14-day sales rate → empty on Sunday",
                  ],
                },
                o: [
                  ["أيوه جهّزه", "m4"],
                  ["مين واخد إجازة النهارده؟", "m3"],
                ],
              },
              m4: {
                b: [
                  "تمام. جهّزت التحويل WH/INT/00412 بـ 120 كرتونة، وبعتّ لمدير المخزن علشان يأكّده.",
                ],
                fx: {
                  s: ["stock"],
                  notify: 1,
                  l: [
                    "stock.picking · internal transfer · draft",
                    "notify · warehouse manager",
                  ],
                },
                o: [
                  ["أنهي فرع كان الأحسن؟", "m1"],
                  ["ابدأ من جديد", "_reset"],
                ],
              },
              m3: {
                b: [
                  "14 موظف: 9 إجازة سنوية، و3 إجازة مرضية، و2 إذن. مفيش مدير فرع غايب النهارده.",
                ],
                fx: { s: ["hr"], l: ["hr.leave · state = approved · today"] },
                o: [
                  ["أنهي فرع كان الأحسن؟", "m1"],
                  ["ليه المياه قليلة في فرع 4؟", "m2"],
                  ["ابدأ من جديد", "_reset"],
                ],
              },
            },
          },
          cs: {
            av: "HF",
            name: "HomeFix",
            sub: "ماريو · وكيل ذكي",
            t0: 1110,
            start: "c0",
            payL: "ادفع {amt} جنيه",
            paying: "جاري الدفع…",
            paidL: "✓ تم الدفع",
            crmT: "CRM · HomeFix",
            cust: "أحمد سمير",
            phone: "+20 10• ••• 4471",
            src: "واتساب",
            stages: ["جديد", "تشخيص", "عرض سعر", "مدفوع"],
            lab: ["الطلب", "القيمة", "الخطوة التالية"],
            needs: { diag: "غسالة · خطأ E21", quote2: "قطعة ثلاجة · RF-450" },
            vals: {
              quote: "من 650 إلى 850 جنيه",
              quote2: "من 380 إلى 420 جنيه",
              paid: "{amt} جنيه · مدفوع",
            },
            next: {
              init: "فهم طلب العميل",
              diag: "في انتظار فحص العميل",
              quote: "إرسال رابط الدفع",
              paid: "متابعة بعد التسليم · غداً 2 م",
              solved: "متابعة غداً · 6 م",
            },
            solvedTag: "حُلّت دون زيارة",
            n: {
              c0: {
                b: [
                  "أهلاً، أنا ماريو من HomeFix 👋 احكيلي إيه اللي حاصل، أو بتدور على إيه.",
                ],
                o: [
                  ["الغسالة بتطلع error E21", "c1"],
                  ["عايز أشتري قطعة غيار", "c6"],
                ],
              },
              c1: {
                b: [
                  "E21 غالباً معناها إن الغسالة مش بتصرّف المية. جرّب حاجتين الأول:\n1. خرطوم الصرف متني؟\n2. الفلتر الصغير اللي تحت من قدّام مسدود؟",
                ],
                fx: "diag",
                o: [
                  ["جربت الاتنين ولسه", "c2"],
                  ["اتحلت، شكراً!", "c5"],
                ],
              },
              c2: {
                b: [
                  "يبقى غالباً طلمبة الصرف. لموديل WM-8KG الطلمبة بـ 650 جنيه، والفني يقدر يركبها بكرة بـ 200 جنيه.",
                ],
                fx: "quote",
                o: [
                  [
                    "احجزلي الفني كمان",
                    "c3",
                    { amt: "850", what: "طلمبة وتركيب" },
                  ],
                  ["القطعة بس", "c3", { amt: "650", what: "طلمبة صرف" }],
                ],
              },
              c3: {
                b: ["تمام: {what}، بـ {amt} جنيه. ده لينك الدفع:"],
                pay: "c4",
                o: [],
              },
              c4: {
                b: [
                  "الدفع وصل، شكراً! الأوردر #HF-2291 اتأكد، وهطمن عليك بعدها.",
                ],
                fx: "paid",
                o: [["ابدأ من جديد", "_reset"]],
              },
              c5: {
                b: [
                  "خبر حلو! سجلت ده على حسابك، وهكلمك بكرة أطمن إن كل حاجة شغالة تمام.",
                ],
                fx: "solved",
                o: [["ابدأ من جديد", "_reset"]],
              },
              c6: {
                b: ["أكيد. الجهاز إيه والموديل كام؟"],
                o: [
                  ["تلاجة · RF-450", "c7"],
                  ["غسالة · WM-8KG", "c2"],
                ],
              },
              c7: {
                b: [
                  "لموديل RF-450 أكتر حاجة بتتطلب جلدة الباب (420 جنيه) والترموستات (380 جنيه). عايز أنهي؟",
                ],
                fx: "quote2",
                o: [
                  ["جلدة الباب", "c3", { amt: "420", what: "جلدة باب RF-450" }],
                  ["الترموستات", "c3", { amt: "380", what: "ترموستات RF-450" }],
                ],
              },
            },
          },
          rest: {
            av: "GH",
            name: "Grill House",
            sub: "بيرد فوراً",
            t0: 1241,
            start: "r0",
            kitchen: "شاشة المطبخ",
            waiting: "في انتظار الطلبات",
            meta: "واتساب · توصيل على العنوان المحفوظ",
            total: "الإجمالي",
            st: ["جديد", "قيد التحضير"],
            tickets: {
              o1: {
                items: ["2 × شاورما فراخ", "1 × بطاطس كبيرة"],
                total: "215 جنيه",
              },
              o2: {
                items: [
                  "2 × شاورما فراخ",
                  "1 × بطاطس كبيرة",
                  "1 × ليمون نعناع",
                ],
                total: "255 جنيه",
              },
              o3: {
                items: ["1 × برجر لحمة", "1 × ليمون نعناع"],
                total: "180 جنيه",
              },
            },
            n: {
              r0: {
                b: [
                  "أهلاً، معاك ماريو مساعد Grill House. تحب تطلب إيه النهارده؟",
                ],
                o: [
                  ["ابعتلي المنيو", "r1"],
                  ["زي آخر مرة", "r5"],
                ],
              },
              r1: {
                b: [
                  "ده منيو النهارده:\nشاورما فراخ · 85 جنيه\nبرجر لحمة · 140 جنيه\nبطاطس كبيرة · 45 جنيه\nليمون نعناع · 40 جنيه",
                ],
                o: [["2 شاورما وبطاطس كبيرة", "r2"]],
              },
              r2: {
                b: [
                  "2 شاورما فراخ و1 بطاطس كبيرة، الحساب 215 جنيه. تحب تشرب حاجة؟",
                ],
                o: [
                  ["زوّد ليمون نعناع", "r3"],
                  ["لا كده تمام", "r4"],
                ],
              },
              r3: {
                b: [
                  "اتزوّد. الإجمالي 255 جنيه. نوصّله على نفس عنوان المرة اللي فاتت؟",
                ],
                o: [["أيوه نفس العنوان", "d2"]],
              },
              r4: {
                b: ["الإجمالي 215 جنيه. نوصّله على نفس عنوان المرة اللي فاتت؟"],
                o: [["أيوه نفس العنوان", "d1"]],
              },
              r5: {
                b: [
                  "آخر مرة طلبت برجر لحمة وليمون نعناع، 180 جنيه. نفس الطلب؟",
                ],
                o: [["أيوه لو سمحت", "d3"]],
              },
              d1: {
                b: ["تمام، الأوردر #1042 في المطبخ وهيوصلك في حدود 35 دقيقة."],
                fx: "o1",
                o: [["ابدأ من جديد", "_reset"]],
              },
              d2: {
                b: ["تمام، الأوردر #1042 في المطبخ وهيوصلك في حدود 35 دقيقة."],
                fx: "o2",
                o: [["ابدأ من جديد", "_reset"]],
              },
              d3: {
                b: ["تمام، الأوردر #1042 في المطبخ وهيوصلك في حدود 35 دقيقة."],
                fx: "o3",
                o: [["ابدأ من جديد", "_reset"]],
              },
            },
          },
          book: {
            av: "AC",
            name: "AutoCare",
            sub: "بيرد فوراً",
            t0: 675,
            start: "k0",
            calT: "تقويم Odoo · الحجوزات",
            cols: ["غداً", "الأحد"],
            rows: ["10:00 ص", "12:30 م", "4:00 م"],
            busy: "محجوز",
            newL: "جديد",
            hint: "المواعيد المتاحة تأتي من هذا التقويم مباشرة.",
            saved: "تم الحفظ في Odoo · تذكير مجدول مساء اليوم السابق",
            n: {
              k0: {
                b: [
                  "أهلاً، معاك ماريو مساعدك الذكي للحجز في AutoCare. عربيتك محتاجة إيه؟",
                ],
                o: [
                  ["تغيير زيت", "k1", { svc: "تغيير زيت" }],
                  ["فحص شامل", "k1", { svc: "فحص شامل" }],
                  ["صيانة تكييف", "k1", { svc: "صيانة تكييف" }],
                ],
              },
              k1: {
                b: ["{svc}، تمام. يناسبك يوم إيه؟"],
                o: [
                  ["بكرة", "k2", { day: "بكرة", di: 0 }],
                  ["يوم الحد", "k3", { day: "يوم الحد", di: 1 }],
                ],
              },
              k2: {
                b: ["المواعيد المتاحة بكرة:"],
                o: [
                  ["12:30 م", "k4", { time: "12:30 م", ti: 1 }],
                  ["4:00 م", "k4", { time: "4:00 م", ti: 2 }],
                ],
              },
              k3: {
                b: ["المواعيد المتاحة يوم الحد:"],
                o: [
                  ["10:00 ص", "k4", { time: "10:00 ص", ti: 0 }],
                  ["4:00 م", "k4", { time: "4:00 م", ti: 2 }],
                ],
              },
              k4: {
                b: [
                  "تم الحجز: {svc}، {day} الساعة {time}. هيوصلك تذكير بالليل قبلها.",
                ],
                fx: "book",
                o: [["احجز موعد تاني", "_reset"]],
              },
            },
          },
          odoo: {
            av: "M",
            name: "ماريو",
            sub: "مساعد ذكي داخل Odoo",
            t0: 630,
            start: "o0",
            invT: "فواتير العملاء",
            draft: "المسودة جاهزة",
            cols: ["الرقم", "العميل", "الاستحقاق", "المبلغ (جنيه)", "الحالة"],
            due: [
              "17 أكتوبر",
              "30 أكتوبر",
              "8 نوفمبر",
              "28 نوفمبر",
              "2 ديسمبر",
            ],
            st: { od: "متأخرة {d} يوماً", nd: "لم تستحق بعد" },
            q0: "account.move · customer invoices",
            q: {
              ov: "account.move · out_invoice · not paid · due < today",
              top: "account.move · open invoices · group by partner",
              rem: "mail.compose.message · draft · INV/2026/0412",
            },
            n: {
              o0: {
                b: ["أهلاً، أنا ماريو. محتاج إيه النهارده؟"],
                o: [
                  ["إيه الفواتير المتأخرة؟", "o1"],
                  ["مين أكبر عملائي دلوقتي؟", "o2"],
                ],
              },
              o1: {
                b: [
                  "فيه 3 فواتير متأخرة، إجماليها 128,500 جنيه. أقدمها INV/2026/0412 لـ Green Valley Farms، متأخرة 34 يوم.",
                ],
                fx: "ov",
                o: [
                  ["اكتب تذكير لأقدم فاتورة", "o3"],
                  ["مين أكبر عملائي دلوقتي؟", "o2"],
                ],
              },
              o2: {
                b: [
                  "حسب الفواتير المفتوحة: Horizon Trading بـ 51,000 جنيه، وGreen Valley Farms بـ 46,000 جنيه، وAl Noor Pharmacy بـ 31,500 جنيه.",
                ],
                fx: "top",
                o: [
                  ["إيه الفواتير المتأخرة؟", "o1"],
                  ["ابدأ من جديد", "_reset"],
                ],
              },
              o3: {
                b: [
                  "دي مسودة لـ Green Valley Farms:\n«مرحباً، نود تذكيركم بأن الفاتورة INV/2026/0412 بقيمة 46,000 جنيه استحقت في 17 أكتوبر. نرجو إفادتنا بموعد السداد المتوقع. شكراً لكم.»",
                ],
                fx: "rem",
                o: [["ابدأ من جديد", "_reset"]],
              },
            },
          },
          phone: {
            callName: "خط خدمة العملاء",
            incoming: "مكالمة واردة",
            live: "ماريو على الخط",
            ended: "انتهت المكالمة",
            play: "شغّل المكالمة",
            again: "شغّلها مرة أخرى",
            hint: "اضغط تشغيل لتتابع مكالمة تجريبية، وستظهر المحادثة هنا أولاً بأول.",
            who: { ai: "ماريو", c: "العميل" },
            sysT: "ما فعله النظام",
            empty: "لا شيء بعد. شغّل المكالمة.",
            look: [
              ["الطلب", "A-2291"],
              ["المنتج", "غسالة 8 كيلو"],
              ["الحالة", "خرج للتوصيل"],
              ["وصول المندوب", "حوالي 20 دقيقة"],
            ],
            wa: "تم الإرسال على واتساب: اسم المندوب ورقمه",
            lines: [
              [
                "ai",
                "أهلاً بحضرتك، معاك ماريو من خدمة العملاء. أقدر أساعدك إزاي؟",
              ],
              ["c", "أنا طالب غسالة يوم الحد ولسه موصلتش."],
              ["ai", "ثواني أشوفهالك. رقم الأوردر كام؟"],
              ["c", "A-2291."],
              [
                "ai",
                "لقيته. خرج من المخزن الصبح، والمندوب هيوصلك في حدود 20 دقيقة. أبعتلك رقمه على واتساب؟",
                "look",
              ],
              ["c", "ياريت."],
              ["ai", "تمام، بعته لحضرتك على واتساب. أي خدمة تانية؟", "wa"],
            ],
          },
          retail: {
            k: ["الفروع", "على وشك النفاد", "تحويلات اليوم"],
            notes: [
              "فرع 4 ينفد يوم الأحد",
              "فرع 2 ينفد غداً",
              "فرع 3 ينفد غداً",
            ],
            moved: "‎+{q} نُقلت من المخزن",
            title: "المخزون حسب الفرع",
            cols: ["المنتج", "المخزن", "فرع 1", "فرع 2", "فرع 3", "فرع 4"],
            prods: [
              "مياه 1.5 لتر × 6",
              "أرز 5 كجم",
              "زيت طعام 1 لتر",
              "سكر 1 كجم",
            ],
            find: "اعرض ما على وشك النفاد",
            create: "أنشئ 3 تحويلات",
            done: "تم إنشاء التحويلات",
            aiT: "اقتراح ذكي · بناءً على مبيعات آخر 14 يوماً",
            ph: "اضغط الزر وسيراجع الذكاء الاصطناعي كل فرع مقابل مبيعاته.",
            sugg: [
              "نقل 120 كرتونة مياه إلى فرع 4 (تنفد يوم الأحد)",
              "نقل 60 كيس أرز إلى فرع 2 (ينفد غداً)",
              "نقل 80 زجاجة زيت إلى فرع 3 (ينفد غداً)",
            ],
            doneT: "تم · أُرسلت 3 تحويلات إلى المخزن",
          },
          factory: {
            title: "من الطلب إلى التسليم",
            ask: "هل نسلّم في الموعد؟ اسأل الذكاء الاصطناعي",
            order: "طلب جديد",
            orderD: "500 وحدة أرفف معدنية لمتاجر الأمل، التسليم الأحد 6 ديسمبر",
            vq: "في الموعد؟",
            vwait: "جارٍ الفحص…",
            vwarn: "الدهان ناقص",
            vok: "في الموعد ✓",
            matT: "الخامات",
            need: "المطلوب",
            stock: "المتوفر",
            short: "ناقص",
            enough: "كافٍ",
            arriving: "يصل الاثنين",
            mats: [
              ["صاج", 1250, 1400, "كجم"],
              ["بودرة دهان", 40, 28, "كجم"],
              ["مسامير", 8e3, 9500, "قطعة"],
            ],
            aiShort:
              "بودرة الدهان ناقصة 12 كجم. المورد المعتاد يستطيع التوريد يوم الاثنين، قبل بدء الدهان يوم الأربعاء.",
            approve: "اطلب 12 كجم دهان",
            approved: "أُرسل أمر الشراء للمورد",
            planT: "خطة الإنتاج · خط 2",
            plan: [
              ["قص وثني", "الاثنين والثلاثاء"],
              ["دهان", "الأربعاء"],
              ["تجميع وتغليف", "الخميس"],
            ],
            run: "ابدأ الإنتاج",
            units: "وحدة",
            delT: "التسليم",
            delWait: "في انتظار الإنتاج",
            delOk: "جاهز الخميس 3 ديسمبر، قبل موعد الأحد 6 ديسمبر",
            again: "شغّله مرة أخرى",
          },
          ld: {
            brand: "Daily Market",
            hi: "أهلاً أحمد",
            me: "أحمد",
            tier: "عضو فضي",
            pts: "نقطة",
            toGold: "باقي {n} نقطة للمستوى الذهبي",
            scan: "امسح للدفع عند الكاشير",
            scanning: "اعرض الكود ده على الكاشير",
            paid: "دفعت 350 جنيه · ‎+35 نقطة",
            offerT: "مختار ليك",
            offer:
              "بتشتري قهوة أغلب أيام السبت. خد خصم 20% على القهوة الويك إند ده.",
            save: "احفظ العرض",
            saved: "اتحفظ في محفظتك ✓",
            rewards: "المكافآت",
            rw: [
              ["قهوة مجاناً", 300],
              ["قسيمة 50 جنيه", 500],
              ["توصيل مجاني", 200],
            ],
            dashT: "لوحة برنامج الولاء",
            k: ["الأعضاء", "زيارات هذا الشهر", "النقاط الممنوحة"],
            feedT: "آخر النشاط",
            feed: [
              ["منى", "‎+22 نقطة"],
              ["كريم", "استبدل قهوة مجانية"],
              ["سارة", "‎+48 نقطة"],
            ],
            winT: "ملاحظة ذكية",
            win: "312 عميلاً لم يزوروا المتجر منذ 30 يوماً، وأغلبهم كانوا يشترون الخضار والفاكهة.",
            winBtn: "أرسل لهم عرض عودة",
            winDone: "أُرسل العرض إلى 312 عميلاً",
          },
          hrd: {
            pay: "المرتبات",
            att: "الحضور والإجازات",
            menu: { att: "أيام الحضور", slips: "إيصالات مرتبات الموظف", run: "مرتبات الشهر" },
            month: "نوفمبر 2026",
            period: "الشهر المالي، من 26 أكتوبر إلى 25 نوفمبر 2026",
            runT: "مرتبات نوفمبر 2026",
            slipT: "إيصال راتب",
            names: ["يوسف مجدي", "تامر سعد", "سارة نبيل", "عمر فتحي", "نور خالد", "منى عادل", "محمود علي", "ليلى هاني", "كريم حسن", "هبة طارق", "دينا أشرف", "أحمد سمير"],
            sites: { op: "التشغيل", sa: "المبيعات", te: "التقنية", hr: "الموارد البشرية", fi: "المالية" },
            steps: ["مسودة", "تم الحساب", "مؤكد"],
            state: { wait: "في الانتظار", rev: "تحتاج مراجعة", done: "المنتهية" },
            attCards: { late: "تأخير", punch: "نسيان بصمة", absent: "غائب", perm: "بإذن", all: "الكل" },
            slipCards: { wait: "تم الحساب", rev: "تحتاج مراجعة", done: "المنتهية", all: "الكل" },
            attCols: ["الموظف", "تأخير (د)", "نسيان بصمة", "غياب", "أيام الخصم"],
            slipCols: ["الموظف", "الموقع", "الأيام", "الإجمالي", "التأمينات", "الضريبة", "الصافي", "الحالة"],
            kind: { late: "تأخير", punch: "نسيان بصمة", absent: "غياب", perm: "بإذن" },
            min: "دقيقة",
            none: "بدون خصم",
            ded: "الخصم: {n} يوم",
            clean: "لا توجد ملاحظات هذا الشهر",
            approve: "اعتماد إذن",
            totals: ["الإجمالي", "الخصومات والسلف", "ضرائب وتأمينات الشركة", "الصافي للصرف"],
            before: "قبل التأكيد",
            checkCols: ["البند", "النتيجة", "من"],
            checks: ["لا يوجد مرتب", "لا يوجد تاريخ بداية عقد", "لا يوجد رقم قومي", "لا مستحق أو مستحق بالسالب", "الجزاءات في حدود أجر 5 أيام في الشهر", "مُعلَّم للمراجعة"],
            pass: "يجتاز",
            look: "يحتاج مراجعة",
            confirm: "تأكيد المرتبات",
            recalc: "أعد الحساب",
            stale: "الحضور تغيّر بعد آخر حساب.",
            stop: "يوجد إيصال مُعلَّم للمراجعة. افتحه أولاً:",
            confirmed: "تم تأكيد 12 إيصالاً. كشف المرتبات وملفات التأمينات والضرائب جاهزة للتصدير.",
            back: "كل الإيصالات",
            reviewed: "تمت المراجعة",
            why: "مُعلَّم للمراجعة: غياب يوم ونسيان البصمة ثلاث مرات في شهر واحد.",
            slipTotals: ["الإجمالي", "إجمالي الخصومات", "صافي المرتب"],
            tabs: { how: "طريقة الحساب", calc: "احتساب المرتب" },
            file: "من ملف الموظف",
            fileRows: ["الموقع", "الفترة", "أيام شهر المرتب", "أجر اليوم", "بدل المواصلات"],
            span: "26 أكتوبر إلى 25 نوفمبر",
            cutLine: "خُصم من {name} {v} هذا الشهر.",
            cutBtn: "اعرف السبب",
            reasonsT: "سبب كل خصم",
            noCuts: "لا توجد خصومات حضور في هذا الإيصال.",
            reasons: {
              absent: ["يوم بدون عمل وبدون إجازة معتمدة، فلا يُستحق أجره.", "قانون العمل، مادة 1: الأجر مقابل العمل"],
              late: ["التأخير رقم {k} هذا الشهر. في لائحة هذه الشركة: الأول تنبيه، والثاني ربع يوم، والثالث نصف يوم.", "لائحة الشركة، وفق مادتي 137 و138 من قانون العمل"],
              punch: ["نسيان البصمة رقم {k} هذا الشهر. في لائحة هذه الشركة: الأول تنبيه، ثم ربع يوم عن كل مرة.", "لائحة الشركة، وفق مادتي 137 و138 من قانون العمل"],
            },
            limits: "جزاءات الشهر: {p} يوم من حد أقصى 5 أيام (مادة 143). ويُبلَّغ الموظف وتُسمع أقواله قبل أي جزاء (مادة 141).",
            aiName: "المساعد الذكي",
            aiNote: "اضغط على أي سطر والمساعد الذكي يشرحه لك. الشرح في هذا العرض مُعدّ مسبقًا.",
            aiLaw: "السند:",
            explain: [
              ["المرتب الأساسي من ملف الموظف، ومنه يُحسب أجر اليوم: {basic} ÷ 30 = {day}.", "قانون العمل 14 لسنة 2025، مادة 2: الشهر 30 يومًا"],
              ["بدل شهري ثابت من ملف الموظف. خصومات الحضور تُحسب على المرتب الأساسي فقط، فلا تمس البدل.", "عقد الموظف"],
              ["حصة الموظف 11% من أجر التأمينات: {insured} × 11% = {insurance}. والشركة تدفع حصتها فوق ذلك.", "قانون التأمينات 148 لسنة 2019"],
              ["{days} يوم خصم ({why}) × أجر اليوم {day} = {off}.", "قانون العمل، مواد 137 و141 و143"],
              ["قسط من سلفة الموظف: {advance}. أقصى قسط مسموح هذا الشهر 10% من الأجر بعد التأمينات، أي {cap}، وبدون أي فوائد.", "قانون العمل، مادة 113"],
              ["الإجمالي {gross}، ناقص التأمينات {insurance}، وخصم الحضور {off}، وقسط السلفة {advance} = {net}.", "قانون العمل، مادة 115: للموظف بيان بمفردات أجره"],
              ["محسوبة على شرائح ضريبة المرتبات. الشركة تتحملها في هذا المثال، فلا تنقص من الصافي.", "قانون ضريبة الدخل 91 لسنة 2005"],
            ],
            noOff: "لا توجد خصومات حضور هذا الشهر، فلم يُخصم شيء هنا.",
            noAdvance: "لا توجد سلفة مفتوحة على الموظف، فلم يُخصم شيء هنا.",
            lines: ["المرتب الأساسي", "بدل المواصلات", "التأمينات الاجتماعية، حصة الموظف", "خصومات الحضور", "قسط السلفة", "صافي المرتب", "ضريبة المرتب، تتحملها الشركة"],
          },
          apps: {
            caps: ["سوق الخدمات", "طلب الرحلات"],
            hint: "اسحب لتدوير الهاتف، واضغط للتبديل بين التطبيقين",
          },
          sound: "الصوت",
          now: "الآن",
          tapSee: "اضغط لتراه في النظام",
          pipes: {
            loyalty: [
              ["app", "التطبيق"],
              ["ai", "ماريو"],
              ["crm", "CRM"],
              ["wa", "واتساب"],
            ],
            factory: [
              ["erp", "الطلب"],
              ["ai", "ماريو"],
              ["box", "المخزون"],
              ["bell", "المشتريات"],
            ],
            cs: [
              ["wa", "واتساب"],
              ["ai", "ماريو"],
              ["crm", "CRM"],
              ["pay", "الدفع"],
            ],
            rest: [
              ["wa", "واتساب"],
              ["ai", "ماريو"],
              ["erp", "المطبخ"],
              ["bell", "الشيف"],
            ],
            book: [
              ["wa", "واتساب"],
              ["ai", "ماريو"],
              ["cal", "Odoo"],
              ["bell", "الفني"],
            ],
            mgr: [
              ["erp", "الـ ERP"],
              ["ai", "ماريو"],
              ["wa", "واتساب"],
              ["bell", "المدير"],
            ],
            phone: [
              ["call", "المكالمة"],
              ["ai", "ماريو"],
              ["erp", "الـ ERP"],
              ["wa", "واتساب"],
            ],
            clinic: [
              ["cal", "الحجوزات"],
              ["ai", "ماريو"],
              ["erp", "الجدول"],
              ["wa", "الموظفون"],
            ],
            retail: [
              ["chart", "المبيعات"],
              ["ai", "ماريو"],
              ["erp", "التحويلات"],
              ["box", "المخزن"],
            ],
          },
          toasts: {
            cs: ["تم استلام الدفع", "{amt} جنيه · طلب #HF-2291"],
            cs2: ["متابعة مجدولة", "سيتابع ماريو مع العميل غداً"],
            rest: ["طلب جديد #1042", "شاشة المطبخ · توصيل"],
            book: ["حجز جديد", "{svc} · {day} الساعة {time}"],
            mgr: ["مدير المخزن", "التحويل WH/INT/00412 في انتظارك"],
            odoo: ["تم حفظ المسودة", "تذكير الفاتورة INV/2026/0412 جاهز"],
            phone: ["تم الإرسال على واتساب", "اسم المندوب ورقمه"],
            clinic: [
              "تم إرسال الجدول",
              "أُرسلت الورديات الجديدة إلى 23 موظفاً على واتساب",
            ],
            retail: ["المخزن", "3 تحويلات جاهزة للتجهيز"],
            factory1: ["أُرسل أمر الشراء", "12 كجم بودرة دهان · تصل الاثنين"],
            factory2: ["الطلب جاهز", "500 وحدة أرفف · الخميس 3 ديسمبر"],
            loy: ["عملية شراء جديدة", "أحمد · 350 جنيه · ‎+35 نقطة"],
            loyWin: ["تم إرسال الحملة", "عرض عودة · 312 عميلاً"],
          },
          clinic: {
            title: "العيادة غداً",
            k1: "حجوزات الغد",
            k2: "الموظفون في الورديات",
            k3: "الحجوزات المغطاة",
            bk: "حجزاً",
            lvls: ["مزدحمة", "هادئة", "متوسطة"],
            roles: ["أطباء", "تمريض", "استقبال"],
            noChange: "بدون تغيير",
            shifts: [
              "الصباح · من 9 إلى 1",
              "الظهر · من 1 إلى 5",
              "المساء · من 5 إلى 9",
            ],
            plan: "خطط للغد بالذكاء الاصطناعي",
            apply: "طبّق على الجدول",
            applied: "تم تحديث الجدول وإرساله للموظفين على واتساب",
            ph: "لدى العيادة غداً 88 حجزاً. اضغط الزر وسيحسب الذكاء الاصطناعي عدد الأطباء والتمريض وموظفي الاستقبال الذي تحتاجه كل وردية فعلاً.",
            aiT: "خطة ذكية للموظفين",
            res: "ورديات الغد تحتاج 7 أشخاص أقل، وكل الحجوزات ما زالت مغطاة. فترة الظهر هي الأهدأ، فيمكن أن يأخذ طبيب واثنان من التمريض هذه الوردية إجازة.",
          },
        },
      },
    };
  Object.assign(s.en, {
    nav1: "Services",
    nav3: "Live demos",
    nav4: "MK Solutions",
    nav5: "About",
    talk: "Tell us your problem",
    aNav: "Main menu",
    skip: "Skip to content",
    h1: "Business systems with AI built in",
    lead: "We build ERP and HR systems on Odoo, clinic systems, websites and mobile apps, and assistants that answer on WhatsApp and the phone. Each system reads its own numbers and answers your team in plain words.",
    probBtn: "Tell us your problem",
    sampleHero: "Sample data",
    waName: "Mario",
    waSub: "Assistant on WhatsApp",
    hc1: "How did we do yesterday?",
    hc2: "1.24M EGP in sales. This week is 6% up on last week, and Branch 3 did best.",
    hc3: "Why is water running low in Branch 4?",
    hc4: "It’s selling 40% faster than usual since Thursday. I prepared a transfer of 120 cartons from the warehouse.",
    hcBtn: "Approve the transfer",
    hcDone: "Sent to the warehouse",
    erpApp: "Inventory",
    erpCrumb: "Transfers",
    erpK1: "Sales yesterday",
    erpV1: "1.24M EGP",
    erpK2: "This week",
    erpV2: "+6%",
    erpK3: "Running low",
    erpV3: "Water, Branch 4",
    erpC1: "Reference",
    erpC2: "To",
    erpC3: "Product",
    erpC4: "Qty",
    erpC5: "Status",
    erpReady: "Ready",
    erpDone: "Done",
    erpR4b: "Branch 4",
    erpR4p: "Water 1.5 L",
    erpR3b: "Branch 3",
    erpR3p: "Sugar 1 kg",
    erpR2b: "Branch 1",
    erpR2p: "Sunflower oil",
    erpR1b: "Branch 2",
    erpR1p: "Rice 5 kg",
    oH: "Why we build on Odoo Community",
    solCta: "Ask about this template",
    sol1b: "Built on Odoo Community",
    sol2b: "Built on Odoo 19 Community",
    sol5b: "Fully customizable",
    sol3b: "Connects to your system",
    sol4b: "Works on your own data",
    abRole: "Founder and AI solutions engineer",
    abSk: "Skills:",
    abChips:
      "Odoo 16 to 20, Python, AI agents, prompt engineering, system architecture, WhatsApp and voice.",
    nxT: "What happens after you send",
    nx1: "We read your message and reply by email or WhatsApp.",
    nx2: "We ask a few questions and look at how your team works today.",
    nx3: "You get a written plan with what you need, the price and the timeline, before you commit to anything.",
    nx4: "We build it with you, you see something working every week, and we stay after launch.",
    fName: "Your name",
    fEmail: "Email",
    fPhone: "WhatsApp or phone",
    fContactHelp: "Fill in at least one of them so we can reply.",
    fCompany: "Company (optional)",
    fNeed: "What do you need? (optional)",
    send: "Send request",
    sending: "Sending…",
    fSmall: "Prefer your own email app? Write to us at",
    errName: "Write your name so we know who to reply to.",
    errEmail:
      "This email looks incomplete. It should look like name@company.com",
    errPhone: "This number looks too short. Write the full mobile number.",
    errContact: "Add an email or a WhatsApp number so we can reply.",
    errSum: "Check these fields",
    sentT: "Your request reached us",
    sentP: "Thanks. We'll read it and reply by email or WhatsApp.",
    failT: "We couldn't send it from here",
    failP:
      "Your message is still in the form. Try again, or send the same message by email or on WhatsApp.",
    retry: "Try again",
    failMail: "Send by email",
    failWa: "Send on WhatsApp",
    subject: "Inquiry from the MK Automation website",
    subjectNew: "New request from the MK Automation website",
    msg: (e) =>
      `Hello MK Automation,\n\n${e.name ? "I'm " + e.name + (e.company ? " from " + e.company : "") + ".\n" : ""}${e.needs.length ? "I need: " + e.needs.join(", ") + ".\n" : ""}\n${e.problem}\n${e.email ? "\nEmail: " + e.email : ""}${e.phone ? "\nWhatsApp or phone: " + e.phone : ""}`,
  }),
    Object.assign(s.ar, {
      nav1: "الخدمات",
      nav3: "جرّب بنفسك",
      nav4: "حلول MK",
      nav5: "من نحن",
      talk: "احكِ لنا مشكلتك",
      aNav: "القائمة الرئيسية",
      skip: "انتقل إلى المحتوى",
      h1: "أنظمة لشركتك والذكاء الاصطناعي في قلبها",
      lead: "نبني أنظمة ERP وموارد بشرية على Odoo، وأنظمة للعيادات، ومواقع وتطبيقات للموبايل، ومساعدين يردّون على واتساب والهاتف. كل نظام يقرأ أرقامه بنفسه ويرد على فريقك بكلام بسيط.",
      probBtn: "احكِ لنا مشكلتك",
      sampleHero: "بيانات تجريبية",
      waName: "ماريو",
      waSub: "مساعد على واتساب",
      hc1: "إيه أخبار امبارح؟",
      hc2: "المبيعات 1.24 مليون جنيه، والأسبوع ده أعلى 6% من اللي قبله. فرع 3 الأحسن.",
      hc3: "ليه المية قربت تخلص في فرع 4؟",
      hc4: "بتتباع أسرع من العادي بـ 40% من يوم الخميس. جهزتلك تحويل 120 كرتونة من المخزن.",
      hcBtn: "وافق على التحويل",
      hcDone: "اتبعت للمخزن",
      erpApp: "المخزون",
      erpCrumb: "التحويلات",
      erpK1: "مبيعات أمس",
      erpV1: "1.24 مليون جنيه",
      erpK2: "هذا الأسبوع",
      erpV2: '<bdi dir="ltr">+6%</bdi>',
      erpK3: "مخزون منخفض",
      erpV3: "مياه، فرع 4",
      erpC1: "المرجع",
      erpC2: "إلى",
      erpC3: "المنتج",
      erpC4: "الكمية",
      erpC5: "الحالة",
      erpReady: "جاهز",
      erpDone: "تم",
      erpR4b: "فرع 4",
      erpR4p: "مياه 1.5 لتر",
      erpR3b: "فرع 3",
      erpR3p: "سكر 1 كجم",
      erpR2b: "فرع 1",
      erpR2p: "زيت عباد الشمس",
      erpR1b: "فرع 2",
      erpR1p: "أرز 5 كجم",
      oH: "لماذا نبني على Odoo Community",
      solCta: "اسأل عن هذا القالب",
      sol1b: "مبني على Odoo Community",
      sol2b: "مبني على Odoo 19 Community",
      sol5b: "قابل للتخصيص بالكامل",
      sol3b: "يرتبط بنظامك",
      sol4b: "يعمل على بياناتك",
      abRole: "المؤسس ومهندس حلول الذكاء الاصطناعي",
      abSk: "المهارات:",
      abChips:
        "Odoo من 16 إلى 20، وPython، ووكلاء الذكاء الاصطناعي، وهندسة الأوامر، وتصميم الأنظمة، وواتساب والمكالمات.",
      nxT: "ماذا يحدث بعد أن ترسل رسالتك؟",
      nx1: "نقرأ رسالتك ونرد عليك بالبريد الإلكتروني أو على واتساب.",
      nx2: "بنسأل كام سؤال ونشوف فريقك بيشتغل إزاي النهارده.",
      nx3: "تصلك خطة مكتوبة فيها ما تحتاجه والسعر والمدة، قبل أن تلتزم بأي شيء.",
      nx4: "بنبني معاك، وتشوف حاجة شغالة كل أسبوع، ونفضل معاك بعد التشغيل.",
      fName: "اسمك",
      fEmail: "البريد الإلكتروني",
      fPhone: "رقم الواتساب أو الموبايل",
      fContactHelp: "اكتب واحد منهم على الأقل علشان نعرف نرد عليك.",
      fCompany: "الشركة (اختياري)",
      fNeed: "ما الذي تحتاجه؟ (اختياري)",
      send: "ابعت الطلب",
      sending: "جارٍ الإرسال…",
      fSmall: "تفضّل الإرسال من بريدك الإلكتروني؟ راسلنا على",
      errName: "اكتب اسمك لنعرف لمن نرد.",
      errEmail:
        "يبدو أن البريد الإلكتروني ناقص. يجب أن يكون مثل name@company.com",
      errPhone: "الرقم قصير. اكتب رقم الهاتف المحمول كاملاً.",
      errContact: "أضف بريداً إلكترونياً أو رقم واتساب لنتمكن من الرد عليك.",
      errSum: "راجع هذه الحقول",
      sentT: "طلبك وصلنا",
      sentP: "شكراً لك. سنقرؤها ونرد عليك بالبريد الإلكتروني أو على واتساب.",
      failT: "ماقدرناش نبعته من هنا",
      failP:
        "رسالتك لسه موجودة في الفورم. جرّب تاني، أو ابعت نفس الرسالة بالإيميل أو على واتساب.",
      retry: "حاول مرة أخرى",
      failMail: "أرسلها بالبريد الإلكتروني",
      failWa: "أرسلها على واتساب",
      subject: "استفسار من موقع MK Automation",
      subjectNew: "طلب جديد من الموقع",
      msg: (e) =>
        `أهلاً MK Automation،\n\n${e.name ? "أنا " + e.name + (e.company ? " من " + e.company : "") + ".\n" : ""}${e.needs.length ? "أحتاج: " + e.needs.join("، ") + ".\n" : ""}\n${e.problem}\n${e.email ? "\nالبريد الإلكتروني: " + e.email : ""}${e.phone ? "\nرقم واتساب أو الهاتف: " + e.phone : ""}`,
    }),
    Object.assign(s.en, {
      h1: "ERP and HR systems with AI built in",
      lead: "MK Automation is a software company in Cairo. We build Odoo ERP, HR and payroll, clinic systems, websites and apps, and assistants that answer on WhatsApp and the phone. Each system reads its own numbers and answers your team in plain words.",
      sH: "Our services, from a company website to a factory ERP",
      sP: "Pick one thing or hand us the whole project. We work with retail chains, factories, clinics, restaurants and service companies in Egypt. Every system we build has AI features, and you deal directly with the people who build it.",
      v1h: "AI assistants on WhatsApp and phone",
      v4h: "ERP on Odoo for sales, stock and accounting",
      v4p: "Sales, purchasing, stock, accounting and manufacturing in one system, for retail chains with many branches and for factories.",
      v5h: "HR, payroll and fingerprint attendance",
      v9h: "Clinic systems",
      v9p: "Bookings, patient files, doctors' schedules, HR and payroll for clinics, with shifts planned from the next day's bookings.",
      v2p: "Reports, data entry and follow-ups that used to take hours now run on their own, and the messages and summaries are written for you.",
      v7h: "Websites in Arabic and English",
      v7p: "Company websites that load fast on any phone, with an assistant that answers your visitors, like Mario on this page.",
      v8p: "Apps for Android, iPhone and the web, including loyalty apps with points and rewards.",
      dH: "Try our ERP, HR and WhatsApp systems yourself",
      dP: "Each demo shows how the system works, with sample data. Tap the buttons and watch what happens inside the system.",
      nx4: "We build it with you step by step, and we stay with you after launch.",
      footNap: "MK Automation, software company in Cairo, Egypt",
      foot: "© 2026 MK Automation",
    }),
    Object.assign(s.ar, {
      h1: "أنظمة ERP وموارد بشرية، والذكاء الاصطناعي في قلبها",
      lead: "<bdi>MK Automation</bdi> شركة برمجة في القاهرة. نبني أنظمة ERP على أودو، وبرامج الموارد البشرية والرواتب، وأنظمة العيادات، ومواقع وتطبيقات، ومساعدين يردّون على واتساب والهاتف. وكل نظام يقرأ أرقامه بنفسه ويرد على فريقك بكلام بسيط.",
      sH: "خدماتنا، من موقع الشركة إلى نظام ERP لمصنع كامل",
      sP: "اختر خدمة واحدة أو سلّمنا المشروع كله. نعمل مع سلاسل المتاجر والمصانع والعيادات والمطاعم وشركات الخدمات في مصر. كل نظام نبنيه فيه مزايا ذكاء اصطناعي، وتتعامل مباشرة مع الفريق الذي يبنيه.",
      v1h: "مساعد ذكي على واتساب والهاتف (شات بوت)",
      v4h: "نظام ERP على أودو للمبيعات والمخزون والحسابات",
      v4p: "المبيعات والمشتريات والمخزون والحسابات والتصنيع في نظام واحد، لسلاسل المتاجر متعددة الفروع وللمصانع.",
      v5h: "برنامج موارد بشرية ورواتب، وحضور وانصراف بالبصمة",
      v9h: "برنامج إدارة العيادات",
      v9p: "الحجوزات وملفات المرضى وجداول الأطباء والموارد البشرية والرواتب للعيادات، مع ورديات تُخطَّط من حجوزات اليوم التالي.",
      v2p: "التقارير وإدخال البيانات والمتابعات التي كانت تأخذ ساعات أصبحت تعمل تلقائياً، والرسائل والملخصات تُكتب لك.",
      v7h: "تصميم مواقع إلكترونية",
      v7p: "مواقع للشركات باللغتين العربية والإنجليزية تفتح بسرعة على أي هاتف، ومعها مساعد يرد على زوارك، مثل ماريو في هذه الصفحة.",
      v8p: "تطبيقات لأندرويد وآيفون والويب، منها تطبيقات الولاء بالنقاط والمكافآت.",
      oH: "لماذا نبني على أودو؟",
      oP: "أودو (Odoo Community) مفتوح المصدر، فلا توجد رسوم على كل مستخدم. نضبطه على فروعك ومنتجاتك وموافقاتك وتقاريرك، وننقل بياناتك من Excel أو من نظامك القديم، ونضيف الذكاء الاصطناعي فوقه.",
      dH: "جرّب بنفسك أنظمة ERP والموارد البشرية ومساعد واتساب",
      dP: "كل عرض يوضح طريقة عمل النظام ببيانات تجريبية. اضغط الأزرار وشاهد ما يحدث داخل النظام.",
      abH: "من وراء <bdi>MK Automation</bdi>",
      nx4: "نبنيه معك خطوة بخطوة، ونبقى معك بعد التشغيل.",
      footNap: "<bdi>MK Automation</bdi>، شركة برمجة في القاهرة، مصر",
      foot: "© 2026 <bdi>MK Automation</bdi>",
    }),
    (s.en.langBtn = "العربية"),
    (s.en.aLang = "العربية"),
    (s.ar.langBtn = "English"),
    (s.ar.aLang = "English"),
    Object.assign(s.en, {
      solP: "Every business runs differently. Each solution starts from a template we built and tested at real clients, and we change it to fit how your company works, the way a tailor adjusts a proven pattern to your size. It goes live only after it runs on your own data without errors.",
      ab2: "He is good at turning what a manager describes in a meeting into a clear plan the team can build, which is where many projects go wrong. He leads a small team of developers and takes part in every project, from the first meeting to launch.",
      v2p: "Reports, data entry and follow-ups that used to take hours now run on their own, and the system writes the messages and summaries for you.",
      v9p: "Bookings, patient files, doctors' schedules, HR and payroll for clinics. The system plans the shifts from the next day's bookings.",
    }),
    Object.assign(s.ar, {
      solP: "كل شركة لها طريقتها في العمل. كل حل يبدأ من قالب بنيناه وجرّبناه عند عملاء حقيقيين، ثم نعدّله ليناسب طريقة عمل شركتك، كما يعدّل الخيّاط تصميماً مجرّباً على مقاس صاحبه. ولا يبدأ التشغيل إلا بعد أن يعمل على بياناتك دون أخطاء.",
      ab2: "يجيد تحويل ما يشرحه المدير في اجتماع إلى خطة واضحة يستطيع الفريق تنفيذها، وهي المرحلة التي تتعثر فيها مشاريع كثيرة. يقود فريقاً صغيراً من المطورين، ويشارك في كل مشروع من أول اجتماع حتى التشغيل.",
      v1p: "يرد على عملائك، ويستقبل الطلبات والحجوزات، ويسجلها في نظامك على مدار الساعة.",
      v2p: "التقارير وإدخال البيانات والمتابعات التي كانت تأخذ ساعات أصبحت تعمل تلقائياً، ويكتب النظام الرسائل والملخصات بدلاً منك.",
      v9p: "الحجوزات وملفات المرضى وجداول الأطباء والموارد البشرية والرواتب للعيادات، ويخطط النظام الورديات من حجوزات اليوم التالي.",
    }),
    Object.assign(s.en, {
      h1: "Software that runs your business and answers you on WhatsApp",
      lead: "We're MK Automation, a software company in Cairo. We build Odoo ERP for sales, stock and accounting, HR and payroll with fingerprint attendance, clinic systems, websites and apps. Each system comes with an assistant that answers questions about your numbers in plain words.",
      waBtnL: "Message us on WhatsApp",
      waHello:
        "Hi, I saw your website and I'd like to ask about a system for my company.",
      planLine:
        "Before you commit to anything, you get a written plan with what you need, the price and the timeline.",
      trust:
        "Our systems run today at a retail chain, a manufacturer, a restaurant and service companies.",
      sP: "Pick one thing or hand us the whole project. We work with retail chains, factories, clinics, restaurants and service companies in Egypt, and you talk directly to the team that builds your system.",
      v1h: "WhatsApp and phone assistants (chatbots)",
      v1p: "They answer your customers, take orders and bookings, and record them in your system at any hour.",
      v4p: "One system for sales, purchasing, stock, accounting and manufacturing, where you follow all your branches and warehouses.",
      v5p: "Fingerprint attendance, shifts, payroll and leave for every branch. Every morning you get a summary of who came in, who was absent and who was late.",
      v9p: "Bookings, patient files, doctors' schedules, HR and payroll for clinics, and it suggests staff shifts from tomorrow's bookings.",
      v3h: "Reports and dashboards",
      v3p: "A screen of numbers for each department, and an assistant that explains what changed and why.",
      v2h: "Manual work done automatically",
      v2p: "Reports, data entry and customer follow-ups take your team hours. We make them run on their own, and the messages and summaries arrive written for you.",
      v8p: "An app for your company on Android and iPhone, such as a points and rewards app for your customers.",
      oH: "What is Odoo, and why we build on it",
      oP: "Odoo is business management software used by companies around the world. We build on its open edition, Odoo Community, which has no license fee per user. We set it up around your branches, products and reports, and move your data in from Excel or your old system.",
      o1b: "No license fee per user",
      o1s: "Add staff and branches without paying a license for each new account.",
      o2b: "Your data stays with you",
      o2s: "It runs on a server in your company or on online hosting you choose.",
      dP: "12 demos with sample data. Pick the one closest to your business and tap the buttons to see what happens.",
      solH: "Systems we've already proven, adjusted to how you work",
      solP: "We start every system from a version we built and tested at real clients, then adjust it to your branches and the way you work, like a tailor cutting a suit to your size from a proven pattern. We switch it on only after testing it on your own data.",
      solCta: "Ask about",
      sol3: "Assistants on WhatsApp, the phone and your website that take orders, bookings and questions, sell, take payment and add the customer to your customer list (CRM).",
      ab1: "I'm Marwan Khater, founder of MK Automation. Before the company I built ERP and HR systems, WhatsApp and phone assistants, and tools inside Odoo for companies in Egypt, and they all still run at those companies today.",
      ab2: "I attend the first meeting with you myself, turn what you explain into a clear plan, and then follow the developers' work with you until the system is running.",
      abChips: "I work with Odoo versions 16 to 20.",
      nx2: "We ask a few questions and understand how your team works right now.",
      fPhone: "WhatsApp or mobile number",
      fEmail: "Email",
      fContactHelp: "A WhatsApp number or an email is enough for us to reply.",
      needs: [
        "I have a problem and want your advice",
        "A new system",
        "Add AI to my system",
        "Manual work I want automated",
        "Website or app",
        "Not sure yet",
      ],
      send: "Send your message",
      sendWa: "Message us on WhatsApp",
      sentT: "Your message reached us",
      failP:
        "Your message is still in the form. Try again, or send it by email or on WhatsApp.",
    }),
    Object.assign(s.en.demo.info.cs, {
      p: "The customer tells Mario the problem. Mario asks a few questions, suggests the fix or the spare part, sends a payment link, adds the customer to your customer list (CRM) and follows up later.",
      also: "Also built for clinics, real estate, car service, online stores, schools and sales to other companies.",
    }),
    Object.assign(s.ar, {
      h1: "برامج تدير شركتك، وتسألها على واتساب فتردّ عليك",
      lead: "نحن <bdi>MK Automation</bdi>، شركة برمجة في القاهرة. نبني برامج المبيعات والمخزون والحسابات (ERP على أودو)، والموارد البشرية والرواتب بالبصمة، وأنظمة العيادات، والمواقع والتطبيقات. ومع كل نظام مساعد يجيبك عن أرقام شركتك بكلام بسيط.",
      waBtnL: "راسلنا على واتساب",
      waHello: "مرحباً، اطلعت على موقعكم وأود السؤال عن نظام لشركتي.",
      planLine:
        "قبل أن تلتزم بأي شيء، تصلك خطة مكتوبة فيها ما تحتاجه والسعر والمدة.",
      trust: "أنظمتنا تعمل اليوم في سلسلة متاجر، ومصنع، ومطعم، وشركات خدمات.",
      hc3: "ليه مية فرع 4 قربت تخلص؟",
      sP: "اختر خدمة واحدة أو سلّمنا المشروع كله. نعمل مع سلاسل المتاجر والمصانع والعيادات والمطاعم وشركات الخدمات في مصر، وتتكلم مباشرة مع الفريق الذي يبني نظامك.",
      v1h: "مساعد يرد على عملائك في واتساب والهاتف (شات بوت)",
      v1p: "يجيب عن أسئلتهم، ويأخذ طلباتهم وحجوزاتهم ويسجلها في نظامك، في أي ساعة من اليوم.",
      v4p: "برنامج واحد للمبيعات والمشتريات والمخزون والحسابات والتصنيع، تتابع منه كل فروعك ومخازنك.",
      v5p: "الحضور بالبصمة والورديات والرواتب والإجازات لكل الفروع، ويصلك كل صباح ملخص بالحضور والغياب والتأخير.",
      v9p: "الحجوزات وملفات المرضى وجداول الأطباء والموارد البشرية والرواتب للعيادات، ويقترح ورديات الموظفين حسب حجوزات الغد.",
      v3h: "تقارير ولوحات متابعة",
      v3p: "شاشة أرقام لكل قسم، ومساعد يشرح لك ما الذي تغيّر ولماذا.",
      v2h: "مهام يدوية تتم تلقائياً (أتمتة)",
      v2p: "التقارير وإدخال البيانات ومتابعة العملاء تأخذ من فريقك ساعات. نجعلها تتم وحدها، وتصلك الرسائل والملخصات مكتوبة.",
      v8p: "تطبيق لشركتك على أندرويد وآيفون، مثل تطبيق نقاط ومكافآت لعملائك.",
      oH: "ما هو أودو، ولماذا نبني عليه؟",
      oP: "أودو (<bdi>Odoo</bdi>) برنامج لإدارة الشركات تستخدمه شركات كثيرة حول العالم. نبني على نسخته المفتوحة (<bdi>Odoo Community</bdi>)، وهي بلا رسوم ترخيص عن كل مستخدم. نضبطه على فروعك ومنتجاتك وتقاريرك، وننقل إليه بياناتك من Excel أو من نظامك القديم.",
      o1b: "بلا رسوم ترخيص عن كل مستخدم",
      o1s: "أضف موظفين وفروعاً دون أن تدفع ترخيصاً عن كل حساب جديد.",
      o2b: "بياناتك عندك",
      o2s: "يعمل على جهاز سيرفر داخل شركتك، أو على استضافة أونلاين تختارها.",
      dP: "هنا 12 عرضاً ببيانات تجريبية. اختر نوع نشاطك، واضغط الأزرار لترى ما يحدث.",
      solH: "أنظمة جرّبناها من قبل، ونعدّلها على طريقة عملك",
      solP: "نبدأ كل نظام من نسخة بنيناها وجرّبناها عند عملاء حقيقيين، ثم نعدّلها على فروعك وطريقة عملك، مثل الخيّاط الذي يفصّل بدلة على مقاسك من موديل مجرّب. ولا نشغّل النظام عندك إلا بعد تجربته على بياناتك.",
      solCta: "اسأل عن",
      sol3: "مساعدون على واتساب والهاتف وموقعك يستقبلون الطلبات والحجوزات والأسئلة، ومساعد يبيع ويستلم الدفع ويسجّل العميل في قائمة عملائك (<bdi>CRM</bdi>).",
      ab1: "أنا مروان خاطر، مؤسس <bdi>MK Automation</bdi>. قبل الشركة بنيت أنظمة ERP وموارد بشرية، ومساعدين على واتساب والهاتف، وأدوات داخل أودو لشركات في مصر، وما زالت كلها تعمل عندهم حتى اليوم.",
      ab2: "أحضر بنفسي أول اجتماع معك، وأكتب ما تشرحه لي في خطة واضحة، ثم أتابع فريق المطورين معك حتى يبدأ النظام في العمل.",
      abChips: "أعمل على أودو من النسخة 16 حتى 19.",
      nx2: "نسألك بعض الأسئلة لنفهم كيف يعمل فريقك الآن.",
      fPhone: "رقم الواتساب أو الموبايل",
      fContactHelp: "يكفي رقم واتساب أو بريد إلكتروني لنرد عليك.",
      needs: [
        "لدي مشكلة وأريد رأيكم",
        "نظام جديد",
        "إضافة ذكاء اصطناعي لنظامي",
        "عمل يدوي أريد أن يتم تلقائياً",
        "موقع أو تطبيق",
        "لم أقرر بعد",
      ],
      send: "أرسل رسالتك",
      sendWa: "راسلنا على واتساب",
      sentT: "وصلتنا رسالتك",
      failT: "لم نتمكن من إرسالها من هنا",
      failP:
        "رسالتك ما زالت في النموذج. حاول مرة أخرى، أو أرسلها بالبريد الإلكتروني أو على واتساب.",
      odooNote:
        "<bdi>Odoo</bdi> علامة تجارية مملوكة لشركة <bdi>Odoo S.A.</bdi>، وشركة <bdi>MK Automation</bdi> مستقلة عنها.",
    }),
    Object.assign(s.ar.demo.info.cs, {
      p: "العميل يحكي لماريو مشكلته. ماريو يسأله ويقترح الحل أو قطعة الغيار، ثم يرسل له رابط الدفع ويسجله في قائمة عملائك (<bdi>CRM</bdi>)، ويتابع معه بعدها.",
    }),
    Object.assign(s.en, {
      abRole: "Founder and team lead",
      ab1: "I'm Marwan Khater, founder of MK Automation. I lead a team that builds AI agents and ERP systems, and I've run projects from WhatsApp and phone agents to ERP and HR systems that run whole companies.",
      ab2: "Many of these were large, company-wide projects with many branches and thousands of automated tests. I still attend the first meeting with every client myself and stay with the project until it goes live.",
      abChips: "I work with Odoo versions 16 to 20.",
    }),
    Object.assign(s.ar, {
      abRole: "المؤسس وقائد الفريق",
      ab1: "أنا مروان خاطر، مؤسس <bdi>MK Automation</bdi>. أقود فريقاً يبني مساعدين أذكياء وأنظمة ERP، وأدرت مشاريع من مساعدين على واتساب والهاتف إلى أنظمة ERP وموارد بشرية تدير شركات كاملة.",
      ab2: "كثير من هذه المشاريع كان كبيراً، لشركات بفروع كثيرة، وفيها آلاف الاختبارات الآلية. وما زلت أحضر أول اجتماع مع كل عميل بنفسي، وأبقى مع المشروع حتى يبدأ العمل.",
    }),
    Object.assign(s.en, {
      h1: "Odoo ERP that answers you on WhatsApp",
      lead: "We build Odoo ERP, HR and payroll with fingerprint attendance, and clinic systems for companies in Egypt. Each comes with an assistant you can ask about your numbers on WhatsApp. We also build websites and apps.",
      hc2: "1.24M in sales. This week is 6% up on last week, and Branch 3 did best.",
      sH: "What we build",
      sP: "Pick one thing or hand us the whole project. We work with retail chains, factories, clinics, restaurants and service companies, and you talk directly to the team that builds your system.",
      o2s: "It runs on a server in your company or on online hosting you choose, in your own country if you prefer.",
      solH: "Systems we've already run for clients, adjusted to how you work",
      solP: "We start every system from a version we built and ran for clients before, then adjust it to your branches and the way you work, like a tailor fitting a proven pattern to your size. We switch it on only after testing it on your own data.",
      sol1: "Sales, purchasing, stock, accounting and manufacturing for retail chains and factories. Built on Odoo.",
      sol2: "Fingerprint attendance, shifts, payroll, leave and hiring for every branch. Built on Odoo.",
      sol4: "Dashboards and analysis that explain your numbers and warn you early.",
      ab1: "I'm Marwan Khater, founder of MK Automation. I lead a team that builds AI agents and ERP systems, and I've run projects from WhatsApp and phone agents to ERP and HR systems.",
      ab2: "Many of them were for companies with many branches, and we wrote thousands of automated tests so we find problems before the client's team does. I attend the first meeting with every client myself and stay with the project until it goes live.",
      fPhone: "WhatsApp or mobile number (with country code)",
    }),
    Object.assign(s.ar, {
      h1: "نظام ERP على أودو، تسأله على واتساب فيردّ عليك",
      lead: "نبني أنظمة ERP على أودو، وبرامج موارد بشرية ورواتب بالبصمة، وأنظمة للعيادات. ومع كل نظام مساعد تسأله عن أرقامك على واتساب. ونبني أيضاً المواقع والتطبيقات.",
      hc2: "المبيعات 1.24 مليون، والأسبوع ده أعلى 6% من اللي قبله. فرع 3 الأحسن.",
      sH: "ما الذي نبنيه",
      sP: "اختر خدمة واحدة أو سلّمنا المشروع كله. نعمل مع سلاسل المتاجر والمصانع والعيادات والمطاعم وشركات الخدمات، وتتكلم مباشرة مع الفريق الذي يبني نظامك.",
      o2s: "يعمل على جهاز سيرفر داخل شركتك، أو على استضافة أونلاين تختارها، داخل بلدك إن أردت.",
      solH: "أنظمة شغّلناها عند عملاء من قبل، ونعدّلها على طريقة عملك",
      solP: "نبدأ كل نظام من نسخة بنيناها وشغّلناها عند عملاء من قبل، ثم نعدّلها على فروعك وطريقة عملك، كما يضبط الخيّاط تصميماً مجرّباً على مقاسك. ولا نشغّل النظام عندك إلا بعد تجربته على بياناتك.",
      sol1: "المبيعات والمشتريات والمخزون والحسابات والتصنيع لسلاسل المتاجر والمصانع. مبني على أودو.",
      sol2: "الحضور بالبصمة والورديات والرواتب والإجازات والتوظيف لكل الفروع. مبني على أودو.",
      sol4: "لوحات متابعة وتحليل يشرح أرقامك وينبهك مبكراً.",
      ab1: "أنا مروان خاطر، مؤسس <bdi>MK Automation</bdi>. أقود فريقاً يبني مساعدين أذكياء وأنظمة ERP، وأدرت مشاريع من مساعدين على واتساب والهاتف إلى أنظمة ERP وموارد بشرية.",
      ab2: "كثير منها كان لشركات متعددة الفروع، وكتبنا لها آلاف الاختبارات الآلية لنجد الأخطاء قبل أن يجدها فريق العميل. وما زلت أحضر أول اجتماع مع كل عميل بنفسي، وأبقى مع المشروع حتى يبدأ العمل.",
      fPhone: "رقم واتساب أو الهاتف المحمول (مع رمز الدولة)",
    }),
    Object.assign(s.en, {
      tryDemo: "Try the demo",
      aMario: "Ask Mario",
      footDesc: "Business systems with AI built in, from Cairo.",
      footSvc: "Services",
      footCo: "Company",
      footCt: "Contact",
      footAbout: "About",
      footDemos: "Live demos",
      footContact: "Contact us",
      footCity: "Cairo, Egypt",
      foot: "© 2026 MK Automation",
      fS1: "ERP on Odoo",
      fS2: "HR and payroll",
      fS3: "Clinic systems",
      fS4: "WhatsApp assistants",
      fS5: "Websites and apps",
    }),
    Object.assign(s.ar, {
      tryDemo: "جرّب العرض",
      aMario: "اسأل ماريو",
      footDesc: "أنظمة أعمال بالذكاء الاصطناعي، من القاهرة.",
      footSvc: "الخدمات",
      footCo: "الشركة",
      footCt: "تواصل",
      footAbout: "من نحن",
      footDemos: "العروض الحيّة",
      footContact: "تواصل معنا",
      footCity: "القاهرة، مصر",
      fS1: "نظام ERP على أودو",
      fS2: "الموارد البشرية والرواتب",
      fS3: "أنظمة العيادات",
      fS4: "مساعدو واتساب",
      fS5: "المواقع والتطبيقات",
    });

  // Office operations demo (MK Operations): attendance, approvals, tasks, morning summary
  Object.assign(s.en.demo.tabs, { ops: "Office operations" });
  Object.assign(s.ar.demo.tabs, { ops: "تشغيل المكتب" });
  Object.assign(s.en.demo.info, {
    ops: {
      k: "Our newest system",
      h: "Run the whole office from one screen",
      p: "Attendance, leave, tasks and approvals in one system. Approve requests with one tap, let AI share out new tasks by workload, and send the manager a morning summary on WhatsApp.",
      x: "Odoo HR, Attendance and Project · approval rules · AI task assignment · WhatsApp Business API",
    },
  });
  Object.assign(s.ar.demo.info, {
    ops: {
      k: "أحدث أنظمتنا",
      h: "المكتب كله في شاشة واحدة",
      p: "الحضور والإجازات والمهام والموافقات في نظام واحد. وافق على الطلبات بضغطة، ودع الذكاء الاصطناعي يوزّع المهام الجديدة حسب ضغط العمل، وأرسل للمدير ملخص الصباح على واتساب.",
      x: "أودو للموارد البشرية والحضور والمشاريع · قواعد الموافقات · توزيع المهام بالذكاء الاصطناعي · واتساب بيزنس",
    },
  });
  Object.assign(s.en.demo.pipes, {
    ops: [["finger", "Attendance"], ["erp", "Tasks"], ["ai", "Mario"], ["wa", "Manager"]],
  });
  Object.assign(s.ar.demo.pipes, {
    ops: [["finger", "الحضور"], ["erp", "المهام"], ["ai", "ماريو"], ["wa", "المدير"]],
  });
  Object.assign(s.en.demo.toasts, {
    opsOk: ["Request approved", "{what} · the employee was notified"],
    opsAi: ["Tasks assigned", "3 new tasks · shared by workload"],
    ops: ["Morning summary sent", "WhatsApp · operations manager"],
  });
  Object.assign(s.ar.demo.toasts, {
    opsOk: ["تمت الموافقة", "{what} · وصل إشعار للموظف"],
    opsAi: ["تم توزيع المهام", "3 مهام جديدة · حسب ضغط العمل"],
    ops: ["أُرسل ملخص الصباح", "واتساب · مدير التشغيل"],
  });
  s.en.demo.ops = {
    title: "Operations · head office, today",
    k: ["At work", "On leave", "Tasks due today", "Waiting for you"],
    apT: "Waiting for your approval",
    ap: [
      { who: "Sara Adel", what: "Leave · Thursday and Sunday", note: "9 days left after this. Omar covers her tasks.", short: "Sara's leave" },
      { who: "Omar Fathy", what: "Expense · client visit, 1,850 EGP", note: "Within his monthly limit, receipt attached.", short: "Omar's expense" },
      { who: "Purchasing", what: "Printer toner × 4 · 3,200 EGP", note: "The cheapest of 3 supplier quotes.", short: "Toner order" },
    ],
    approve: "Approve",
    decline: "Decline",
    approved: "Approved",
    declined: "Declined",
    tkT: "Tasks this week",
    cols: ["New", "In progress", "Done"],
    tasks: [
      ["Monthly payroll review", "Mona", 1, "Today"],
      ["Renew the office internet contract", "", 0, "Tue"],
      ["Quote for a new client", "", 0, "Today"],
      ["Onboard two new hires", "", 0, "Wed"],
      ["Update the fire safety file", "Karim", 1, "Overdue"],
      ["Weekly stock count", "Hany", 2, "Done"],
    ],
    nobody: "Unassigned",
    aiBtn: "Assign with AI",
    aiNote: "Mario gave each new task to the right person with the lightest week:",
    assign: [
      [1, "Karim", "admin, 2 open tasks"],
      [2, "Omar", "sales, 1 open task"],
      [3, "Mona", "HR, back from payroll on Tuesday"],
    ],
    sumBtn: "Send the morning summary",
    sumT: "Sent to the manager on WhatsApp",
    sum: (w) =>
      `Good morning ☀️\n49 of 52 at work, 2 of them late, 3 on leave.\n11 tasks due today, 1 overdue: the fire safety file.\n${w ? (w === 1 ? "1 request is" : w + " requests are") + " waiting for you." : "No requests waiting for you."}`,
    time: "9:30 AM",
  };
  s.ar.demo.ops = {
    title: "التشغيل · المقر الرئيسي، اليوم",
    k: ["في العمل", "في إجازة", "مهام اليوم", "بانتظارك"],
    apT: "طلبات تنتظر موافقتك",
    ap: [
      { who: "سارة عادل", what: "إجازة · الخميس والأحد", note: "يتبقى لها 9 أيام، وعمر يغطي مهامها.", short: "إجازة سارة" },
      { who: "عمر فتحي", what: "مصروفات · زيارة عميل، 1,850 جنيه", note: "ضمن حدّه الشهري، والإيصال مرفق.", short: "مصروفات عمر" },
      { who: "المشتريات", what: "حبر طابعة × 4 · 3,200 جنيه", note: "أرخص عرض من 3 موردين.", short: "طلب الحبر" },
    ],
    approve: "موافقة",
    decline: "رفض",
    approved: "تمت الموافقة",
    declined: "تم الرفض",
    tkT: "مهام هذا الأسبوع",
    cols: ["جديدة", "قيد التنفيذ", "منتهية"],
    tasks: [
      ["مراجعة رواتب الشهر", "منى", 1, "اليوم"],
      ["تجديد عقد إنترنت المكتب", "", 0, "الثلاثاء"],
      ["عرض سعر لعميل جديد", "", 0, "اليوم"],
      ["تجهيز موظفَين جديدين", "", 0, "الأربعاء"],
      ["تحديث ملف الأمن والسلامة", "كريم", 1, "متأخرة"],
      ["جرد المخزن الأسبوعي", "هاني", 2, "انتهت"],
    ],
    nobody: "بدون مسؤول",
    aiBtn: "وزّع بالذكاء الاصطناعي",
    aiNote: "أعطى ماريو كل مهمة جديدة للشخص المناسب صاحب أخف أسبوع:",
    assign: [
      [1, "كريم", "الشؤون الإدارية، لديه مهمتان"],
      [2, "عمر", "المبيعات، لديه مهمة واحدة"],
      [3, "منى", "الموارد البشرية، تنتهي من الرواتب الثلاثاء"],
    ],
    sumBtn: "أرسل ملخص الصباح",
    sumT: "وصل للمدير على واتساب",
    sum: (w) =>
      `صباح الخير ☀️\n49 من 52 في العمل، منهم 2 متأخران، و3 في إجازة.\n11 مهمة مطلوبة اليوم، ومهمة متأخرة: ملف الأمن والسلامة.\n${w ? (w === 1 ? "طلب واحد ينتظر" : w === 2 ? "طلبان ينتظران" : w + " طلبات تنتظر") + " موافقتك." : "لا توجد طلبات تنتظرك."}`,
    time: "9:30 ص",
  };
  // Ask Odoo: due dates counted back from today, so overdue and not-due invoices stay true on any day
  {
    const late = [34, 21, 12, -6, -10];
    const day = (n) => new Date(Date.now() - n * 864e5);
    for (const [l, loc] of [["en", "en-GB"], ["ar", "ar-EG-u-nu-latn"]]) {
      const o = s[l].demo.odoo;
      o.due = late.map((n) => day(n).toLocaleDateString(loc, { day: "numeric", month: "short" }));
      const first = day(late[0]).toLocaleDateString(loc, { day: "numeric", month: "long" });
      o.n.o3.b = o.n.o3.b.map((x) => x.replace(/17 (October|أكتوبر)/, first));
    }
  }
  // booking and factory demos: real days from today, never a date in the past
  const dayAt = (n) => new Date(Date.now() + n * 864e5),
    monAhead = (8 - new Date().getDay()) % 7 || 7,
    fmtDay = (d, loc, o) => d.toLocaleDateString(loc, o),
    factoryReady = fmtDay(dayAt(monAhead + 3), "en-GB", { day: "numeric", month: "short" }),
    factoryDue = fmtDay(dayAt(monAhead + 6), "en-GB", { day: "numeric", month: "short" });
  for (const [l, loc] of [["en", "en-GB"], ["ar", "ar-EG-u-nu-latn"]]) {
    const swap = (v, pairs) => JSON.parse(pairs.reduce((t, [a, b]) => t.split(a).join(b), JSON.stringify(v))),
      wd = fmtDay(dayAt(2), loc, { weekday: "long" }),
      dm = (n) => fmtDay(dayAt(monAhead + n), loc, { day: "numeric", month: l === "ar" ? "long" : "short" }),
      d = s[l].demo;
    d.book = swap(d.book, l === "ar" ? [["يوم الحد", "يوم " + wd], ["الأحد", wd]] : [["Sunday", wd]]);
    const f = l === "ar" ? [["6 ديسمبر", dm(6)], ["3 ديسمبر", dm(3)]] : [["6 Dec", dm(6)], ["3 Dec", dm(3)]];
    d.factory = swap(d.factory, f);
    d.toasts.factory2 = swap(d.toasts.factory2, f);
  }
  // demo picker groups, in the order they appear
  const demoGroups = {
    en: ["ERP and operations", "AI agents for your customers", "Management and clinics", "Apps"],
    ar: ["أنظمة ERP والتشغيل", "مساعدون لعملائك", "الإدارة والعيادات", "التطبيقات"],
    keys: [
      ["ops", "retail", "hr", "factory", "odoo"],
      ["cs", "rest", "book", "phone"],
      ["mgr", "clinic"],
      ["loyalty", "apps"],
    ],
  };
  const demoIcon = {
    ops: "ops", retail: "box", hr: "finger", factory: "erp", odoo: "chart",
    cs: "wa", rest: "bag", book: "cal", phone: "call",
    mgr: "chart", clinic: "plus", loyalty: "app", apps: "app",
  };
  let n = "ar" === document.documentElement.lang ? "ar" : "en",
    r = !1;
  // Mario is on every page; the hero scene and the live demos are on the home page only
  const home = !!t("#demos"),
    toHome = (hash) => void (location.href = ("ar" === n ? "/ar/" : "/") + hash);
  const i = (
      (document.currentScript && document.currentScript.src) ||
      location.href
    ).replace(/app\.js(\?.*)?$/, ""),
    l = {
      en: {
        t: "Odoo ERP, HR and WhatsApp AI Agents in Egypt | MK Automation",
        d: "Cairo software company: Odoo ERP, HR and payroll with fingerprint attendance, clinic systems, WhatsApp AI agents, websites and apps. Try the live demos.",
      },
      ar: {
        t: "أودو ERP وبرنامج موارد بشرية وشات بوت واتساب | MK Automation",
        d: "شركة برمجة في القاهرة: نظام ERP على أودو، وبرنامج موارد بشرية بحضور وانصراف بالبصمة، وبرنامج عيادات، وشات بوت واتساب، وتصميم مواقع وتطبيقات. جرّب العروض الحيّة.",
      },
    },
    d = t("#scene"),
    c = t("#rig"),
    h = t("#waBtn"),
    p = t("#erpNew"),
    m = t("#hero");
  let u = !1,
    y = 0,
    b = 0,
    v = 0,
    f = 0,
    g = !1;
  function w() {
    (v += 0.09 * (y - v)), (f += 0.09 * (b - f));
    const e = "rtl" === document.documentElement.dir,
      t = innerWidth <= 720;
    c.style.setProperty(
      "--ry",
      ((e ? 1 : -1) * (t ? 5 : 15) + v * (t ? 4 : 9)).toFixed(2) + "deg",
    ),
      c.style.setProperty(
        "--rx",
        ((t ? 3 : 7) - f * (t ? 3 : 6)).toFixed(2) + "deg",
      ),
      Math.abs(y - v) > 0.003 || Math.abs(b - f) > 0.003
        ? requestAnimationFrame(w)
        : (g = !1);
  }
  const k = () => {
    g || e || ((g = !0), requestAnimationFrame(w));
  };
  home && (matchMedia("(pointer: fine)").matches
    ? (m.addEventListener(
        "pointermove",
        (e) => {
          const t = d.getBoundingClientRect();
          (y = Math.max(
            -1,
            Math.min(1, ((e.clientX - t.left) / t.width) * 2 - 1),
          )),
            (b = Math.max(
              -1,
              Math.min(1, ((e.clientY - t.top) / t.height) * 2 - 1),
            )),
            k();
        },
        { passive: !0 },
      ),
      m.addEventListener("pointerleave", () => {
        (y = 0), (b = 0), k();
      }))
    : addEventListener(
        "scroll",
        () => {
          const e = Math.min(1, scrollY / (m.offsetHeight || 1));
          (e >= 1 && b >= 1) || ((b = e), (y = 0.6 * -e), k());
        },
        { passive: !0 },
      ),
    h.addEventListener("click", () => {
      u ||
        ((u = !0),
        h.classList.add("done"),
        h.setAttribute("aria-disabled", "true"),
        (h.textContent = "✓ " + s[n].hcDone),
        "none" !== getComputedStyle(p.closest(".erp")).display &&
          F(h, p.closest(".erp"), s[n].erpR4p + ", 120"),
        setTimeout(
          () => {
            p.classList.add("on"), N(2);
          },
          e ? 0 : 650,
        ),
        setTimeout(() => at("hero"), e ? 0 : 1300));
    }));
  const A = demoGroups.keys.flat();
  let $ = "ops",
    M = [],
    T = 0;
  const S = (e, t) => {
    M.push(setTimeout(e, t));
  };
  function x() {
    M.forEach(clearTimeout),
      (M = []),
      T++,
      document.querySelectorAll(".toast, .packet").forEach((e) => e.remove());
  }
  const E = (e) =>
      `<div class="st">${e}<span class="sample">${s[n].sample}</span></div>`,
    P = [
      ["INV/2026/0412", "Green Valley Farms", "46,000", "od", 34],
      ["INV/2026/0437", "Al Noor Pharmacy", "31,500", "od", 21],
      ["INV/2026/0451", "Horizon Trading", "51,000", "od", 12],
      ["INV/2026/0466", "Sunrise Office Supply", "18,200", "nd"],
      ["INV/2026/0470", "Delta Foods", "27,900", "nd"],
    ],
    C = {
      cs(e, t, a) {
        const o = s[n].demo.cs;
        "reset" === t &&
          (e._st = {
            stage: 0,
            need: "—",
            val: "—",
            next: o.next.init,
            tag: "",
          });
        const r = e._st,
          i = [];
        "diag" === t &&
          ((r.stage = 1),
          (r.need = o.needs.diag),
          (r.next = o.next.diag),
          i.push(0, 2)),
          "quote" === t &&
            ((r.stage = 2),
            "—" === r.need && (r.need = o.needs.diag),
            (r.val = o.vals.quote),
            (r.next = o.next.quote),
            i.push(1, 2)),
          "quote2" === t &&
            ((r.stage = 2),
            (r.need = o.needs.quote2),
            (r.val = o.vals.quote2),
            (r.next = o.next.quote),
            i.push(0, 1, 2)),
          "paid" === t &&
            ((r.stage = 3),
            (r.val = o.vals.paid.replace(
              /\{(\w+)\}/g,
              (e, t) => (a && a[t]) || "",
            )),
            (r.next = o.next.paid),
            i.push(1, 2)),
          "solved" === t &&
            ((r.tag = o.solvedTag), (r.next = o.next.solved), i.push(2));
        const l = () => {
          const t = [r.need, r.val, r.next];
          e.innerHTML =
            E(o.crmT) +
            q("cs") +
            `<div class="crm"><div class="cust"><span class="cav2">${o.cust[0]}</span><div><b>${o.cust}</b><small>${o.phone} · ${o.src}</small></div>${r.tag ? `<span class="tag">${r.tag}</span>` : ""}</div><div class="stages">${o.stages.map((e, t) => `<span class="${t < r.stage ? "done" : t === r.stage ? "cur" : ""}">${e}</span>`).join("")}</div><dl class="crmf">${o.lab.map((e, a) => `<dt>${e}</dt><dd class="${i.includes(a) ? "flash" : ""}">${t[a]}</dd>`).join("")}</dl></div><div class="log"></div>`;
        };
        if ("reset" === t)
          return l(), void G(e, "crm.lead · new · source = whatsapp");
        if ("paid" === t)
          return (
            F(K(), e, "#HF-2291 · " + a.amt),
            void L(e, 0, 3, () => {
              l(),
                H(e, 3),
                G(e, "payment · " + a.amt + " EGP · captured"),
                G(e, "crm.lead → won · sale.order HF-2291"),
                G(e, "followup · scheduled · tomorrow 14:00"),
                B(e, "cs", a),
                at("cs");
            })
          );
        const d = [...e.querySelectorAll(".log div")].map((e) => e.textContent);
        l(),
          d.forEach((t) => G(e, t)),
          H(e, "quote" === t || "quote2" === t ? 2 : 1),
          G(
            e,
            {
              diag: "ai.diagnose · error E21 → drain",
              quote: "product · drain pump WM-8KG · 650 EGP",
              quote2: "product · RF-450 parts · 2 matches",
              solved: "helpdesk · solved by customer · follow-up set",
            }[t],
          ),
          "solved" === t && B(e, "cs2");
      },
      mgr(e, t) {
        const a = s[n].demo.mgr;
        "reset" !== t
          ? (e
              .querySelectorAll(".src")
              .forEach((e) =>
                e.classList.toggle("on", t.s.includes(e.dataset.k)),
              ),
            t.l.forEach((t) => G(e, t)),
            L(e, 0, t.notify ? 3 : 2, t.notify ? () => B(e, "mgr") : null))
          : (e.innerHTML =
              E(a.sysT) +
              q("mgr") +
              `<div class="srcs">${Object.entries(a.srcs)
                .map(([e, t]) => `<span class="src" data-k="${e}">${t}</span>`)
                .join(
                  "",
                )}</div><div class="st2">${a.logT}</div><div class="log"></div>`);
      },
      rest(e, t) {
        const a = s[n].demo.rest;
        if ("reset" === t)
          return void (e.innerHTML =
            E(a.kitchen) +
            q("rest") +
            `<div class="kit"><p class="empty">${a.waiting}</p></div>`);
        const o = a.tickets[t],
          r = e.querySelector(".kit");
        F(K(), e, "#1042 · " + o.total),
          L(e, 0, 3, () => {
            (r.innerHTML = `<div class="ticket"><div class="tk"><b>#1042</b><span class="pill2 new">${a.st[0]}</span></div><small>${a.meta}</small><ul>${o.items.map((e) => `<li>${e}</li>`).join("")}</ul><div class="tt"><span>${a.total}</span><b>${o.total}</b></div></div>`),
              B(e, "rest"),
              S(() => {
                const e = r.querySelector(".pill2");
                e && ((e.textContent = a.st[1]), (e.className = "pill2 prep"));
              }, 2400),
              at("rest");
          });
      },
      book(e, t, a) {
        const o = s[n].demo.book,
          r = { "0-0": 1, "1-1": 1 },
          i = (e) =>
            `<div class="cal"><span></span>${o.cols.map((e) => `<span class="h">${e}</span>`).join("")}${o.rows.map((t, a) => `<span class="tm">${t}</span>${o.cols.map((t, s) => (r[s + "-" + a] ? `<span class="slot busy">${o.busy}</span>` : e && e.di === s && e.ti === a ? `<span class="slot new">${o.newL}<br>${e.svc}</span>` : '<span class="slot"></span>')).join("")}`).join("")}</div>`;
        "reset" !== t
          ? (F(K(), e, a.svc + " · " + a.time),
            L(e, 0, 3, () => {
              (e.querySelector(".cal").outerHTML = i(a)),
                (e.querySelector(".note").textContent = "✓ " + o.saved),
                B(e, "book", a),
                at("book");
            }))
          : (e.innerHTML =
              E(o.calT) + q("book") + i() + `<p class="note">${o.hint}</p>`);
      },
      odoo(e, t) {
        const a = s[n].demo.odoo;
        if ("reset" === t)
          return void (e.innerHTML =
            E(a.invT) +
            `<div class="tw"><table class="grid"><thead><tr>${a.cols.map((e) => `<th>${e}</th>`).join("")}</tr></thead><tbody>${P.map((e, t) => `<tr><td class="mono">${e[0]}</td><td class="wrap">${e[1]}</td><td>${a.due[t]}</td><td class="num">${e[2]}</td><td><span class="tag ${e[3]}">${a.st[e[3]].replace("{d}", e[4] || "")}</span></td></tr>`).join("")}</tbody></table></div><div class="qline">${a.q0}</div>`);
        const o = e.querySelectorAll("tbody tr");
        o.forEach((e) => e.classList.remove("hl", "hl2")),
          "ov" === t &&
            (P.forEach((e, t) => {
              "od" === e[3] && o[t].classList.add("hl");
            }),
            at("odoo")),
          "top" === t && [2, 0, 1].forEach((e) => o[e].classList.add("hl2")),
          "rem" === t &&
            (o[0].classList.add("hl"),
            o[0].querySelector(".dr") ||
              o[0].lastElementChild.insertAdjacentHTML(
                "beforeend",
                ` <span class="tag dr">${a.draft}</span>`,
              ),
            B(e, "odoo")),
          (e.querySelector(".qline").textContent = a.q[t]);
      },
    },
    R = {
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
    },
    W = (e) => `<svg viewBox="0 0 24 24">${R[e]}</svg>`,
    q = (e) =>
      `<div class="pipe">${s[n].demo.pipes[e].map(([e, t], a, o) => `<div class="pn"><span class="pi">${W(e)}</span><small>${t}</small></div>${a < o.length - 1 ? '<i class="pl"></i>' : ""}`).join("")}</div>`;
  function H(e, t) {
    e
      .querySelectorAll(".pn")
      .forEach((e, a) => e.classList.toggle("on", a <= t)),
      e
        .querySelectorAll(".pl")
        .forEach((e, a) => e.classList.toggle("go", a < t));
  }
  function L(t, a, o, s) {
    let n = 0;
    for (let s = a; s <= o; s++)
      S(() => {
        H(t, s), N(s);
      }, n),
        (n += e ? 60 : 420);
    s && S(s, n);
  }
  // sound stays off until the visitor turns it on
  let I = null,
    O = !1;
  function N(e) {
    if (O)
      try {
        I = I || new (window.AudioContext || window.webkitAudioContext)();
        const t = I.currentTime,
          a = I.createOscillator(),
          o = I.createGain();
        (a.type = "sine"),
          (a.frequency.value = 520 + 90 * e),
          o.gain.setValueAtTime(1e-4, t),
          o.gain.exponentialRampToValueAtTime(0.03, t + 0.01),
          o.gain.exponentialRampToValueAtTime(1e-4, t + 0.12),
          a.connect(o).connect(I.destination),
          a.start(t),
          a.stop(t + 0.14);
      } catch (e) {}
  }
  function j() {
    if (O)
      try {
        I = I || new (window.AudioContext || window.webkitAudioContext)();
        const e = I.currentTime;
        [
          [880, 0],
          [1318.5, 0.13],
        ].forEach(([t, a]) => {
          const o = I.createOscillator(),
            s = I.createGain();
          (o.type = "sine"),
            (o.frequency.value = t),
            s.gain.setValueAtTime(1e-4, e + a),
            s.gain.exponentialRampToValueAtTime(0.11, e + a + 0.02),
            s.gain.exponentialRampToValueAtTime(1e-4, e + a + 0.45),
            o.connect(s).connect(I.destination),
            o.start(e + a),
            o.stop(e + a + 0.5);
        });
      } catch (e) {}
  }
  function B(t, a, o) {
    const [r, i] = s[n].demo.toasts[a],
      l = (e) => e.replace(/\{(\w+)\}/g, (e, t) => (o && o[t]) || "");
    document.querySelectorAll(".toast").forEach((e) => e.remove());
    const d = innerWidth < 720,
      c = document.createElement("div");
    (c.className = "toast" + (d ? " fixed" : "")),
      c.setAttribute("role", "status"),
      (c.innerHTML = `<span class="ti">${W("bell")}</span><div><b>${l(r)}</b><span>${l(i)}</span>${d ? `<em>${s[n].demo.tapSee}</em>` : ""}</div><time>${s[n].demo.now}</time>`),
      d
        ? (document.body.appendChild(c),
          c.addEventListener("click", () => {
            t.scrollIntoView({
              behavior: e ? "auto" : "smooth",
              block: "center",
            }),
              c.remove();
          }))
        : t.appendChild(c),
      j(),
      setTimeout(() => c.classList.add("out"), d ? 5200 : 4200),
      setTimeout(() => c.remove(), d ? 5700 : 4700);
  }
  function F(t, a, o) {
    if (e || !t || !a) return;
    const s = t.getBoundingClientRect(),
      n = a.getBoundingClientRect();
    if (!s.width || !n.width) return;
    const r = document.createElement("div");
    (r.className = "packet"), (r.textContent = o), document.body.appendChild(r);
    const i = s.left + s.width / 2,
      l = s.top + s.height / 2,
      d = n.left + n.width / 2,
      c = n.top + 40,
      h = (i + d) / 2,
      p = Math.min(l, c) - 50;
    r.animate(
      [
        {
          transform: `translate(${i}px, ${l}px) translate(-50%, -50%) scale(.5)`,
          opacity: 0,
        },
        {
          transform: `translate(${h}px, ${p}px) translate(-50%, -50%) scale(1.05)`,
          opacity: 1,
          offset: 0.5,
        },
        {
          transform: `translate(${d}px, ${c}px) translate(-50%, -50%) scale(.6)`,
          opacity: 0.2,
        },
      ],
      { duration: 850, easing: "cubic-bezier(.3,.7,.3,1)" },
    ).onfinish = () => r.remove();
  }
  home && t("#demos").addEventListener(
    "pointerdown",
    () => {
      if (O)
        try {
          (I = I || new (window.AudioContext || window.webkitAudioContext)()),
            "suspended" === I.state && I.resume();
        } catch (e) {}
    },
    { passive: !0 },
  );
  const K = () =>
    document.querySelector("#dstage .msgs .msg:not(.typing):last-child");
  function G(e, t) {
    const a = e.querySelector(".log");
    if (!a) return;
    const o = document.createElement("div");
    for (o.textContent = t, a.appendChild(o); a.children.length > 6; )
      a.firstChild.remove();
  }
  function D(t) {
    const a = s[n].demo.phone,
      o = () =>
        E(a.sysT) +
        q("phone") +
        `<div class="look"><p class="empty">${a.empty}</p></div><div class="log"></div>`;
    t.innerHTML = `<div class="duo"><div class="call"><div class="who"><span class="cav">AI</span><div><b>${a.callName}</b><small class="cst">${a.incoming}</small></div><span class="ctm">0:00</span></div><div class="wave">${Array.from({ length: 34 }, (e, t) => `<i style="--h:${10 + Math.round(24 * Math.abs(Math.sin(1.7 * t)))}px;--d:${((t % 7) * -0.12).toFixed(2)}s"></i>`).join("")}</div><div class="tx" aria-live="polite"><p class="hint">${a.hint}</p></div><button type="button" class="btn primary play">${a.play}</button></div><div class="sys">${o()}</div></div>`;
    const r = t.querySelector(".tx"),
      i = t.querySelector(".wave"),
      l = t.querySelector(".cst"),
      d = t.querySelector(".ctm"),
      c = t.querySelector(".play"),
      h = t.querySelector(".sys");
    c.addEventListener("click", () => {
      x();
      const t = T;
      (c.disabled = !0),
        (r.innerHTML = ""),
        (h.innerHTML = o()),
        (l.textContent = a.live),
        H(h, 0),
        N(0);
      let s = 0,
        n = !0;
      const p = () => {
        n &&
          t === T &&
          ((d.textContent = `0:${String(s).padStart(2, "0")}`), s++, S(p, 1e3));
      };
      p();
      let m = 400;
      a.lines.forEach(([t, o, s]) => {
        S(() => {
          "ai" !== t || h.querySelector(".pn:nth-child(3).on") || H(h, 1),
            "look" === s &&
              (H(h, 2),
              N(2),
              (h.querySelector(".look").innerHTML =
                `<dl>${a.look.map(([e, t]) => `<dt>${e}</dt><dd>${t}</dd>`).join("")}</dl>`),
              G(h, "sale.order · A-2291 → stock.picking · out for delivery")),
            "wa" === s &&
              (H(h, 3),
              h
                .querySelector(".look")
                .insertAdjacentHTML(
                  "beforeend",
                  `<div class="sent">✓ ${a.wa}</div>`,
                ),
              G(h, "whatsapp.send · template = driver_contact"),
              B(h, "phone"));
          const n = document.createElement("p");
          (n.className = t),
            (n.innerHTML = `<b>${a.who[t]}</b>${o}`),
            r.appendChild(n),
            r.scrollTo({
              top: r.scrollHeight,
              behavior: e ? "auto" : "smooth",
            }),
            i.classList.add("on"),
            i.classList.toggle("c", "c" === t);
        }, m),
          (m += e ? 500 : 900 + 26 * o.length),
          S(() => i.classList.remove("on"), m - 250);
      }),
        S(() => {
          (n = !1),
            (l.textContent = a.ended),
            (c.disabled = !1),
            (c.textContent = a.again),
            at("phone");
        }, m);
    });
  }
  const V = [
      [1200, 140, 95, 210, 18],
      [640, 60, 12, 75, 48],
      [900, 85, 70, 9, 66],
      [1050, 110, 130, 95, 102],
    ],
    _ = [
      [0, 4, 120],
      [1, 2, 60],
      [2, 3, 80],
    ];
  function z(t) {
    const a = s[n].demo.retail,
      o = a.cols.slice(2),
      r = (e) => e.toLocaleString("en-US");
    t.innerHTML = `<div class="sys">${E(a.title)}${q("retail")}<div class="ck"><div><span>${a.k[0]}</span><b>4</b></div><div><span>${a.k[1]}</span><b class="rk1">—</b></div><div><span>${a.k[2]}</span><b class="rk2">0</b></div></div><div class="pcards">${a.prods.map((e, t) => `<div class="pcard" data-r="${t}"><div class="ptop"><b>${e}</b><span class="wh">${a.cols[1]} <b class="whv">${r(V[t][0])}</b></span></div><div class="brs">${o.map((e, a) => `<div class="br" data-c="${a + 1}"><div class="col"><i style="--v:${Math.min(1, V[t][a + 1] / 240)}"></i></div><b class="bv">${r(V[t][a + 1])}</b><small>${e}</small></div>`).join("")}</div><div class="pnote"></div></div>`).join("")}</div><div class="sugg"><p class="h6"><span class="ai-chip">AI</span><span>${a.aiT}</span></p><p class="ph">${a.ph}</p></div><div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${a.find}</button><button type="button" class="btn ghost sm" data-a="reset">${s[n].demo.restart}</button></div><div class="log"><div>stock.quant · 4 products × 5 locations</div></div></div>`;
    const i = t.querySelector(".sys"),
      l = t.querySelector(".sugg"),
      d = t.querySelector('[data-a="go"]'),
      c = (e) => i.querySelector(`.pcard[data-r="${e}"]`),
      h = (e, t) => c(e).querySelector(`.br[data-c="${t}"]`);
    let p = 0;
    t.querySelector('[data-a="reset"]').addEventListener("click", () => {
      x(), z(t);
    }),
      d.addEventListener("click", () => {
        if (0 === p)
          (p = 1),
            (d.disabled = !0),
            L(i, 0, 1),
            G(i, "forecast · 14-day sales rate per branch"),
            _.forEach(([e, t], o) =>
              S(
                () => {
                  h(e, t).classList.add("low"),
                    c(e).classList.add("risk"),
                    (c(e).querySelector(".pnote").textContent =
                      "⚠ " + a.notes[o]),
                    (i.querySelector(".rk1").textContent = o + 1),
                    N(o + 1);
                },
                400 + 450 * o,
              ),
            ),
            S(
              () => {
                G(i, "check · 3 items under 2 days of cover"),
                  (l.innerHTML = `<p class="h6"><span class="ai-chip">AI</span><span>${a.aiT}</span></p><ul>${a.sugg.map((e) => `<li>${e}</li>`).join("")}</ul>`),
                  (d.textContent = a.create),
                  (d.disabled = !1),
                  (p = 2);
              },
              400 + 450 * _.length + 200,
            );
        else if (2 === p) {
          (p = 3), (d.disabled = !0), (d.textContent = a.done);
          const t = T,
            o = performance.now(),
            s = e ? 10 : 1100,
            n = _.map(([e, t, a]) => ({
              r: e,
              c: t,
              q: a,
              w0: V[e][0],
              b0: V[e][t],
            }));
          n.forEach(({ r: e, c: t }) => {
            const a = h(e, t);
            a.classList.remove("low"),
              a.classList.add("up"),
              c(e).classList.remove("risk"),
              c(e).classList.add("fixed");
          });
          const m = (e) => {
            if (t !== T) return;
            const a = Math.min(1, (e - o) / s),
              i = 1 - Math.pow(1 - a, 3);
            n.forEach(({ r: e, c: t, q: a, w0: o, b0: s }) => {
              const n = Math.round(s + a * i),
                l = h(e, t);
              (l.querySelector(".bv").textContent = r(n)),
                l.querySelector(".col i").style.setProperty("--v", Math.min(1, n / 240)),
                (c(e).querySelector(".whv").textContent = r(
                  Math.round(o - a * i),
                ));
            }),
              a < 1 && requestAnimationFrame(m);
          };
          requestAnimationFrame(m),
            n.forEach(({ r: e, q: t }) => {
              c(e).querySelector(".pnote").textContent =
                "✓ " + a.moved.replace("{q}", t);
            }),
            (i.querySelector(".rk1").textContent = "0"),
            (i.querySelector(".rk2").textContent = "3"),
            (l.innerHTML = `<p class="h6"><span class="ai-chip">AI</span><span>${a.doneT}</span></p><ul>${a.sugg.map((e) => `<li class="done">✓ ${e}</li>`).join("")}</ul>`),
            [
              "WH/INT/00412 · water → branch 4",
              "WH/INT/00413 · rice → branch 2",
              "WH/INT/00414 · oil → branch 3",
            ].forEach((e) => G(i, e)),
            L(i, 2, 3, () => B(i, "retail")),
            at("retail");
        }
      });
  }
  function Y(t) {
    const a = s[n].demo.factory,
      o = a.mats;
    t.innerHTML = `<div class="sys">${E(a.title)}${q("factory")}\n      <div class="fx-card"><h4>${a.order}<span class="verdict" id="fv">${a.vq}</span></h4><p class="fx-p">${a.orderD}</p></div>\n      <div class="fx-card"><h4>${a.matT}</h4>${o.map(([e, t, o, s], n) => `<div class="mat" data-i="${n}"><span>${e}</span><span class="ms">${a.need} ${t.toLocaleString("en-US")} ${s}</span><span class="mb"><i></i></span><span class="mv"></span></div>`).join("")}<div class="fx-ai" hidden></div></div>\n      <div class="fx-card locked" id="fplan"><h4>${a.planT}</h4><div class="plan-steps">${a.plan.map(([e, t]) => `<div class="pstep"><b>${e}</b><span>${t}</span></div>`).join("")}</div><div class="pgb"><i></i></div><span class="pc">0 / 500 ${a.units}</span></div>\n      <div class="fx-card locked" id="fdel"><h4>${a.delT}</h4><p class="fx-p" id="fdelT">${a.delWait}</p></div>\n      <div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${a.ask}</button><button type="button" class="btn ghost sm" data-a="reset">${s[n].demo.restart}</button></div><div class="log"><div>sale.order · 500 shelving units · due ${factoryDue}</div></div></div>`;
    const r = t.querySelector(".sys"),
      i = t.querySelector('[data-a="go"]'),
      l = t.querySelector("#fv"),
      d = t.querySelector(".fx-ai"),
      c = t.querySelector("#fplan"),
      h = t.querySelector("#fdel");
    let p = 0;
    t.querySelector('[data-a="reset"]').addEventListener("click", () => {
      x(), Y(t);
    }),
      i.addEventListener("click", () => {
        if (0 === p)
          (p = 1),
            (i.disabled = !0),
            (l.textContent = a.vwait),
            L(r, 0, 2),
            G(r, "mrp.bom · 500 units → materials needed"),
            o.forEach(([e, t, o, s], n) =>
              S(
                () => {
                  const e = r.querySelector(`.mat[data-i="${n}"]`),
                    i = o >= t;
                  e.classList.add(i ? "good" : "short"),
                    e.querySelector(".mb i").style.setProperty("--v", Math.min(1, o / t)),
                    (e.querySelector(".mv").innerHTML =
                      `${a.stock} ${o.toLocaleString("en-US")} ${s} · <b>${i ? a.enough + " ✓" : a.short + " " + (t - o) + " " + s}</b>`),
                    N(n + 1);
                },
                500 + 600 * n,
              ),
            ),
            S(
              () => {
                (l.textContent = a.vwarn),
                  (l.className = "verdict warn"),
                  G(r, "stock.quant · powder paint 28 / 40 kg"),
                  (d.hidden = !1),
                  (d.innerHTML = `<p><span class="ai-chip">AI</span>${a.aiShort}</p><button type="button" class="btn primary sm" data-a="buy">${a.approve}</button>`),
                  d
                    .querySelector('[data-a="buy"]')
                    .addEventListener("click", (e) => {
                      (e.currentTarget.outerHTML = `<span class="okline">✓ ${a.approved}</span>`),
                        L(r, 3, 3, () => B(r, "factory1")),
                        G(r, "purchase.order · 12 kg powder paint · supplier");
                      const t = r.querySelector('.mat[data-i="1"]');
                      t.classList.remove("short"),
                        t.classList.add("good", "fixed"),
                        t.querySelector(".mb i").style.setProperty("--v", 1),
                        (t.querySelector(".mv b").textContent =
                          a.arriving + " ✓"),
                        (l.textContent = a.vok),
                        (l.className = "verdict ok"),
                        c.classList.remove("locked"),
                        (i.textContent = a.run),
                        (i.disabled = !1),
                        (p = 2);
                    });
              },
              500 + 600 * o.length + 200,
            );
        else if (2 === p) {
          (p = 3), (i.disabled = !0);
          const t = r.querySelectorAll(".pstep"),
            o = r.querySelector(".pgb i"),
            s = r.querySelector(".pc"),
            n = T,
            l = performance.now(),
            d = e ? 10 : 3e3,
            c = (e) => {
              if (n !== T) return;
              const m = Math.min(1, (e - l) / d),
                u = Math.min(2, Math.floor(3 * m));
              (o.style.transform = `scaleX(${m})`),
                (s.textContent = `${Math.round(500 * m)} / 500 ${a.units}`),
                t.forEach((e, t) => {
                  e.classList.toggle("done", t < u || m >= 1),
                    e.classList.toggle("on", t === u && m < 1);
                }),
                m < 1
                  ? requestAnimationFrame(c)
                  : (h.classList.remove("locked"),
                    h.classList.add("ready"),
                    (r.querySelector("#fdelT").textContent = "✓ " + a.delOk),
                    G(r, `stock.picking · delivery ready · Thu ${factoryReady}`),
                    B(r, "factory2"),
                    at("factory"),
                    (i.textContent = a.again),
                    (i.disabled = !1),
                    (p = 4));
            };
          requestAnimationFrame(c);
        } else 4 === p && (x(), Y(t));
      });
  }
  function U(e) {
    const t = s[n].demo.ld,
      a = (e) => e.toLocaleString("en-US");
    let o = 1240,
      r = 8930,
      i = 214600,
      l = 0;
    const d = (e) => t.toGold.replace("{n}", a(2e3 - e));
    let c = "";
    for (let e = 0; e < 121; e++) {
      const t = Math.floor(e / 11),
        a = e % 11;
      c += `<i class="${(t < 3 && a < 3) || (t < 3 && a > 7) || (t > 7 && a < 3) || (7 * t + 13 * a + t * a) % 5 < 2 ? "" : "e"}"></i>`;
    }
    e.innerHTML = `<div class="duo"><div class="lph">\n      <div class="lph-top"><b>${t.brand}</b><small>${t.hi}</small></div>\n      <div class="lcard"><span class="tier">${t.tier}</span><div class="lpts"><b id="lpts">${a(o)}</b> ${t.pts}</div><div class="lbar"><i style="--v:${o / 2000}"></i></div><small id="lgold">${d(o)}</small></div>\n      <div class="lscan"><button type="button" class="btn primary sm" data-a="scan">${t.scan}</button><div class="lqr" hidden><div class="q">${c}</div><small>${t.scanning}</small></div><p class="lpaid" hidden>✓ ${t.paid}</p></div>\n      <div class="loffer" hidden><small><span class="ai-chip">AI</span>${t.offerT}</small><p>${t.offer}</p><button type="button" class="btn ghost sm" data-a="save">${t.save}</button></div>\n      <div class="lrw"><small>${t.rewards}</small><div class="rwl">${t.rw.map(([e, o]) => `<span>${e}<b>${a(o)} ${t.pts}</b></span>`).join("")}</div></div>\n    </div><div class="sys">${E(t.dashT)}${q("loyalty")}\n      <div class="ck"><div><span>${t.k[0]}</span><b>12,480</b></div><div><span>${t.k[1]}</span><b class="lv">${a(r)}</b></div><div><span>${t.k[2]}</span><b class="lg">${a(i)}</b></div></div>\n      <div class="fx-card"><h4>${t.feedT}</h4><ul class="hfeed lfeed">${t.feed.map(([e, t]) => `<li><span class="av" style="background:#0A86B8">${e[0]}</span><span>${e}</span><em class="ok">${t}</em></li>`).join("")}</ul></div>\n      <div class="fx-ai lwin"><p><span class="ai-chip">AI</span><b>${t.winT}:</b> ${t.win}</p><button type="button" class="btn primary sm" data-a="win">${t.winBtn}</button></div>\n      <div class="log"><div>loyalty.member · 12,480 active</div></div></div></div>`;
    const h = e.querySelector(".sys"),
      p = e.querySelector(".lph");
    p.querySelector('[data-a="scan"]').addEventListener("click", (e) => {
      if (l) return;
      (l = 1), (e.currentTarget.hidden = !0);
      const s = p.querySelector(".lqr");
      (s.hidden = !1),
        N(0),
        S(() => {
          (s.hidden = !0), (p.querySelector(".lpaid").hidden = !1);
          const e = performance.now(),
            n = T,
            l = o;
          o += 35;
          const c = (t) => {
            if (n !== T) return;
            const o = Math.min(1, (t - e) / 900),
              s = Math.round(l + 35 * o);
            (p.querySelector("#lpts").textContent = a(s)),
              o < 1 && requestAnimationFrame(c);
          };
          for (
            requestAnimationFrame(c),
              p.querySelector(".lbar i").style.setProperty("--v", o / 2000),
              p.querySelector("#lgold").textContent = d(o),
              h.querySelector(".lv").textContent = a(++r),
              h.querySelector(".lg").textContent = a((i += 35)),
              h
                .querySelector(".lfeed")
                .insertAdjacentHTML(
                  "afterbegin",
                  `<li class="you"><span class="av" style="background:#0A2540">${t.me[0]}</span><span>${t.me}</span><em class="ok">‎+35 ${t.pts}</em></li>`,
                );
            h.querySelectorAll(".lfeed li").length > 4;

          )
            h.querySelector(".lfeed li:last-child").remove();
          L(h, 0, 2),
            G(h, "pos.order · 350 EGP → loyalty +35"),
            B(h, "loy"),
            S(() => {
              (p.querySelector(".loffer").hidden = !1),
                G(h, "ai.offer · coffee lover · saturday · 20%"),
                at("loy"),
                N(3);
            }, 1400);
        }, 1500);
    }),
      p.querySelector('[data-a="save"]').addEventListener("click", (e) => {
        e.currentTarget.outerHTML = `<span class="okline">${t.saved}</span>`;
      }),
      h.querySelector('[data-a="win"]').addEventListener("click", (e) => {
        (e.currentTarget.outerHTML = `<span class="okline">✓ ${t.winDone}</span>`),
          L(h, 1, 3, () => B(h, "loyWin")),
          G(h, "campaign · comeback offer · 312 customers");
      });
  }
  // the HR demo follows the screens of the system we deliver: attendance days, payslips, one payslip, the month's run.
  // Sample people and wages; every total on screen is worked out from these rows
  function X(t) {
    const a = s[n].demo.hrd,
      // [site, basic wage, advance instalment]; transport is 600 for everyone
      staff = [["op", 17600, 500], ["op", 10400, 500], ["sa", 12400, 0], ["te", 21000, 0], ["te", 15200, 0], ["hr", 13800, 0], ["op", 11200, 0], ["sa", 16300, 0], ["sa", 12000, 700], ["fi", 18900, 0], ["op", 12900, 0], ["fi", 14500, 0]],
      // [employee, month (0 = January), day, what happened, minutes late, days deducted]
      days = [
        [0, 9, 27, "punch", 0, 0], [0, 10, 4, "punch", 0, 0.25], [0, 10, 12, "punch", 0, 0.25], [0, 10, 23, "absent", 0, 1],
        [1, 10, 10, "late", 22, 0], [1, 10, 17, "perm", 0, 0],
        [2, 10, 1, "late", 45, 0], [2, 10, 17, "late", 40, 0.25],
        [3, 9, 28, "late", 20, 0], [3, 10, 4, "late", 25, 0.25], [3, 10, 16, "late", 40, 0.5],
        [4, 10, 3, "punch", 0, 0], [4, 10, 10, "late", 22, 0], [4, 10, 18, "perm", 0, 0], [4, 10, 24, "punch", 0, 0.25],
        [5, 10, 2, "late", 40, 0], [5, 10, 9, "perm", 0, 0], [5, 10, 15, "late", 45, 0],
        [6, 10, 5, "punch", 0, 0], [6, 10, 8, "late", 27, 0], [6, 10, 15, "late", 40, 0.25], [6, 10, 18, "punch", 0, 0.25],
        [7, 10, 5, "late", 22, 0], [7, 10, 8, "punch", 0, 0], [7, 10, 11, "punch", 0, 0.25], [7, 10, 19, "absent", 0, 1],
        [8, 9, 28, "late", 40, 0], [8, 10, 2, "punch", 0, 0], [8, 10, 9, "punch", 0, 0.25], [8, 10, 16, "punch", 0, 0.25], [8, 10, 22, "absent", 0, 1],
        [9, 10, 3, "perm", 0, 0], [9, 10, 17, "perm", 0, 0],
        [10, 10, 2, "late", 27, 0], [10, 10, 12, "late", 40, 0.25],
        [11, 10, 3, "late", 22, 0], [11, 10, 11, "punch", 0, 0],
      ].map(([who, m, d, kind, late, ded], i, all) => ({ who, m, d, kind, late, ded, nth: all.slice(0, i + 1).filter((r) => r[0] === who && r[3] === kind).length })),
      cents = (v) => Math.round(v * 100) / 100,
      num = (v) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      egp = (v) => `<bdi dir="ltr">${num(v)} EGP</bdi>`,
      date = (r) => new Date(2026, r.m, r.d).toLocaleDateString("ar" === n ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "short", day: "numeric", month: "short" }),
      sum = (list, f) => list.reduce((c, r) => c + f(r), 0),
      deducted = (i, kind) => sum(days.filter((r) => r.who === i && (!kind || r.kind === kind)), (r) => r.ded),
      compute = () =>
        staff.map(([site, basic, advance], i) => {
          const gross = basic + 600,
            insured = 100 * Math.round((0.7 * basic) / 100),
            insurance = cents(0.11 * insured),
            off = cents((basic / 30) * deducted(i)),
            taxable = gross - insurance - off,
            // the 20% and 22.5% bands of the salary tax, the only ones these wages reach
            tax = cents(851.9 + 0.2 * (taxable - 10197) + 0.025 * Math.max(0, taxable - 18333.33));
          return { i, site, basic, gross, insured, insurance, off, advance, tax, company: cents(0.1875 * insured), net: cents(taxable - advance), cuts: days.filter((r) => r.who === i && r.ded).map((r) => ({ ...r })) };
        });
    let slips = compute(), view = "run", open = 8, tab = "how", asked = 3, flagged = !0, stale = !1, confirmed = !1, stopped = !1, dayCard = "all", slipCard = "all";
    const unfolded = new Set([8]);
    const stateOf = (r) => (confirmed ? "done" : flagged && 8 === r.i ? "rev" : "wait"),
      badge = (r) => `<span class="hx-b ${stateOf(r)}">${a.state[stateOf(r)]}</span>`,
      btn = (act, label, cls = "", v = "") => `<button type="button" class="hx-btn ${cls}" data-act="${act}"${v === "" ? "" : ` data-v="${v}"`}>${label}</button>`,
      cards = (act, labels, count, on) =>
        `<div class="hx-cards">${Object.keys(labels).map((k) => `<button type="button" class="hx-card k-${k}" data-act="${act}" data-v="${k}" aria-pressed="${k === on}"><i></i><span>${labels[k]}<b>${count(k)}</b></span></button>`).join("")}</div>`,
      steps = () => `<ol class="hx-steps">${a.steps.map((l, i) => `<li${i === (confirmed ? 2 : 1) ? ' aria-current="step"' : ""}>${l}</li>`).join("")}</ol>`,
      month = () => `<div class="hx-month"><i></i><p><b>${a.month}</b><small>${a.period}</small></p></div>`,
      note = (text, extra = "", cls = "") => `<p class="hx-note ${cls}"><span>${text}</span>${extra}</p>`,
      staleNote = () => (stale ? note(a.stale, btn("recalc", a.recalc, "main")) : ""),
      fill = (text, v) => text.replace(/\{(\w+)\}/g, (_, k) => v[k]),
      // the sample company's rules set the penalties; the law sets their limits (Law 14 of 2025, read 24 December 2026)
      reasons = (r) =>
        r.cuts.length
          ? `<ul class="hx-why">${r.cuts.map((c) => `<li><p><b>${date(c)}</b><span class="hx-k k-${c.kind}">${a.kind[c.kind]}</span><strong>${egp((-r.basic / 30) * c.ded)}</strong></p><p>${fill(a.reasons[c.kind][0], { k: c.nth })}</p><small>${a.reasons[c.kind][1]}</small></li>`).join("")}</ul><p class="hx-limits">${fill(a.limits, { p: sum(r.cuts.filter((c) => "absent" !== c.kind), (c) => c.ded) })}</p>`
          : `<p class="hx-limits">${a.noCuts}</p>`,
      explained = (r, i) => {
        const v = { days: sum(r.cuts, (c) => c.ded), why: [...new Set(r.cuts.map((c) => c.kind))].map((k) => `${a.kind[k]} ${sum(r.cuts.filter((c) => k === c.kind), (c) => c.ded)}`).join("ar" === n ? "، " : ", ") };
        for (const k of ["basic", "insured", "insurance", "off", "advance", "gross", "net"]) v[k] = egp(r[k]);
        (v.day = egp(r.basic / 30)), (v.cap = egp(0.1 * (r.gross - r.insurance)));
        const text = 3 === i && !r.off ? a.noOff : 4 === i && !r.advance ? a.noAdvance : fill(a.explain[i][0], v);
        return `<div class="hx-say" id="hx-say"><b>${a.aiName}</b><p>${text}</p><small>${a.aiLaw} ${a.explain[i][1]}</small></div>`;
      },
      rows = (labels, values) => `<dl>${labels.map((l, i) => `<div><dt>${l}</dt><dd>${values[i]}</dd></div>`).join("")}</dl>`;
    const views = {
      att() {
        const shown = staff.map((r, i) => i).filter((i) => "all" === dayCard || days.some((r) => r.who === i && r.kind === dayCard));
        const of = (i, k) => days.filter((r) => r.who === i && r.kind === k).length || "";
        return `<div class="hx-bar"><h4>${a.menu.att}</h4></div><div class="hx-body">${month()}${staleNote()}${cards("dayCard", a.attCards, (k) => ("all" === k ? 23 * staff.length : days.filter((r) => r.kind === k).length), dayCard)}
          <table class="hx-t att"><thead><tr>${a.attCols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${shown
            .map((i) => {
              const mine = days.filter((r) => r.who === i);
              return `<tr class="hx-row"><th scope="row"><button type="button" class="hx-fold" data-act="fold" data-v="${i}" aria-expanded="${unfolded.has(i)}">${a.names[i]}</button></th><td>${sum(mine, (r) => r.late) || ""}</td><td>${of(i, "punch")}</td><td>${of(i, "absent")}</td><td><b>${num(deducted(i))}</b></td></tr>${
                unfolded.has(i)
                  ? `<tr class="hx-in"><td colspan="5"><ul>${mine
                      .map((r) => `<li><b>${date(r)}</b><span class="hx-k k-${r.kind}">${a.kind[r.kind]}${r.late ? ` ${r.late} ${a.min}` : ""}</span><span>${r.ded ? a.ded.replace("{n}", r.ded) : a.none}</span>${r.ded && !confirmed ? btn("permit", a.approve, "", days.indexOf(r)) : ""}</li>`)
                      .join("")}</ul></td></tr>`
                  : ""
              }`;
            })
            .join("")}</tbody></table></div>`;
      },
      slips() {
        const list = slips.filter((r) => "all" === slipCard || stateOf(r) === slipCard);
        return `<div class="hx-bar"><h4>${a.menu.slips}</h4><span class="hx-n" dir="ltr">${list.length} / ${staff.length}</span></div><div class="hx-body">${month()}${staleNote()}${cards("slipCard", a.slipCards, (k) => slips.filter((r) => "all" === k || stateOf(r) === k).length, slipCard)}
          <table class="hx-t slips"><thead><tr>${a.slipCols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${list
            .map((r) => `<tr class="hx-row" data-act="slip" data-v="${r.i}"><th scope="row"><button type="button" data-act="slip" data-v="${r.i}">${a.names[r.i]}</button></th><td>${a.sites[r.site]}</td><td>30</td><td>${egp(r.gross)}</td><td>${egp(r.insurance)}</td><td>${egp(r.tax)}</td><td><b>${egp(r.net)}</b></td><td>${badge(r)}</td></tr>`)
            .join("")}</tbody></table></div>`;
      },
      slip() {
        const r = slips[open], all = [r.basic, 600, -r.insurance, -r.off, -r.advance, r.net, r.tax];
        return `<div class="hx-bar">${btn("go", a.back, "", "slips")}<h4>${a.slipT} ${a.names[open]}</h4>${"rev" === stateOf(r) ? btn("reviewed", a.reviewed, "main") : badge(r)}</div><div class="hx-body">${staleNote()}${"rev" === stateOf(r) ? note(a.why, "", "warn") : ""}
          <div class="hx-sum">${[r.gross, r.gross - r.net, r.net].map((v, i) => `<div class="s${i}"><span>${a.slipTotals[i]}</span><b>${egp(v)}</b></div>`).join("")}</div>
          <div class="hx-tabs">${Object.keys(a.tabs).map((k) => `<button type="button" data-act="tab" data-v="${k}" aria-pressed="${k === tab}">${a.tabs[k]}</button>`).join("")}</div>${
            "how" === tab
              ? `<div class="hx-two"><section><h5>${a.file}</h5>${rows(a.fileRows, [a.sites[r.site], a.span, 30, egp(r.basic / 30), egp(600)])}</section><section><h5>${a.reasonsT}</h5>${reasons(r)}</section></div>`
              : `<div class="hx-lines"><p class="hx-limits">${a.aiNote}</p><ul>${a.lines.map((l, i) => `<li${5 === i ? ' class="net"' : ""}><button type="button" data-act="explain" data-v="${i}" aria-expanded="${i === asked}"${i === asked ? ' aria-controls="hx-say"' : ""}><span class="hx-fold">${l}</span>${egp(all[i] || 0)}</button>${i === asked ? explained(r, i) : ""}</li>`).join("")}</ul></div>`
          }</div>`;
      },
      run() {
        const total = [sum(slips, (r) => r.gross), sum(slips, (r) => r.gross - r.net), sum(slips, (r) => r.tax + r.company), sum(slips, (r) => r.net)],
          last = a.checks.length - 1,
          who = btn("slip", a.names[8], "link", 8);
        return `<div class="hx-bar"><h4>${a.runT}</h4></div><div class="hx-acts">${confirmed ? "" : btn("confirm", a.confirm, "main") + btn("recalc", a.recalc)}${steps()}</div><div class="hx-body">${staleNote()}${stopped && flagged ? note(a.stop, who, "warn") : ""}${confirmed ? note(a.confirmed, "", "good") : ""}${note(fill(a.cutLine, { name: a.names[8], v: egp(slips[8].gross - slips[8].net) }), btn("whyCut", a.cutBtn, "main"), "info")}
          <div class="hx-tot">${total.map((v, i) => `<div class="s${i}"><b>${egp(v)}</b><span>${a.totals[i]}</span></div>`).join("")}</div>
          <h5>${a.before}</h5><table class="hx-t checks"><thead><tr>${a.checkCols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${a.checks
            .map((c, i) => `<tr><th scope="row">${c}</th><td><span class="hx-b ${i === last && flagged ? "bad" : "done"}">${i === last && flagged ? a.look : a.pass}</span></td><td>${i === last && flagged ? who : ""}</td></tr>`)
            .join("")}</tbody></table></div>`;
      },
    };
    const draw = () => {
      const app = "att" === view ? "att" : "pay", on = "slip" === view ? "slips" : view;
      t.innerHTML = `<div class="hrx"><div class="hx-nav"><i class="hx-grid" aria-hidden="true"></i><strong>${a[app]}</strong><nav aria-label="${a[app]}">${["att", "slips", "run"].map((k) => `<button type="button" data-act="go" data-v="${k}"${k === on ? ' aria-current="page"' : ""}>${a.menu[k]}</button>`).join("")}</nav></div>${views[view]()}<div class="hx-foot">${btn("reset", s[n].demo.restart)}<span>${s[n].sample}</span></div></div>`;
    };
    // one listener on the frame, which each drawing replaces; the button just used keeps the keyboard focus
    const act = {
      go: (v) => (view = v),
      slip: (v) => ((open = +v), (tab = "how"), (asked = 3), (view = "slip")),
      whyCut: () => ((open = 8), (tab = "calc"), (asked = 3), (view = "slip")),
      explain: (v) => (asked = asked === +v ? -1 : +v),
      tab: (v) => (tab = v),
      dayCard: (v) => (dayCard = v),
      slipCard: (v) => (slipCard = v),
      fold: (v) => unfolded.delete(+v) || unfolded.add(+v),
      permit: (v) => (Object.assign(days[+v], { kind: "perm", late: 0, ded: 0 }), (stale = !0)),
      recalc: () => ((slips = compute()), (stale = !1)),
      reviewed: () => ((flagged = !1), (view = "run")),
      confirm: () => {
        if (flagged) return (stopped = !0);
        (slips = compute()), (stale = !1), (confirmed = !0), at("hr");
      },
      reset: () => X(t),
    };
    t.onclick = (e) => {
      const b = e.target.closest("[data-act]");
      if (!b || !t.querySelector(".hrx")) return;
      const { act: name, v } = b.dataset, keyboard = 0 === e.detail;
      act[name](v);
      if ("reset" === name) return;
      draw();
      // on a phone the answer is below the fold
      if ("whyCut" === name) t.querySelector(".hx-say").scrollIntoView({ block: "nearest" });
      if (!keyboard) return;
      const same = t.querySelector(`button[data-act="${name}"]${v === undefined ? "" : `[data-v="${v}"]`}`) || t.querySelector('[aria-current="page"]');
      same && same.focus({ preventScroll: !0 });
    };
    draw();
  }
  function Ops(t) {
    const a = s[n].demo.ops,
      tasks = a.tasks.map((r) => r.slice());
    let waiting = a.ap.length,
      assigned = !1,
      sent = !1;
    const ini = (w) => (w ? w.trim()[0] : "?"),
      card = (r, i) =>
        `<li class="ops-t${r[1] ? "" : " free"}${r[3] === a.tasks[4][3] ? " late" : ""}" data-i="${i}"><span class="ops-tt">${r[0]}</span><span class="ops-meta"><span class="ops-av${r[1] ? "" : " none"}" title="${r[1] || a.nobody}">${ini(r[1])}</span><span>${r[1] || a.nobody}</span><em>${r[3]}</em></span></li>`,
      board = () =>
        a.cols
          .map((c, k) => {
            const list = tasks.map((r, i) => [r, i]).filter(([r]) => r[2] === k);
            return `<div class="ops-col"><h5>${c}<span>${list.length}</span></h5><ul>${list.map(([r, i]) => card(r, i)).join("")}</ul></div>`;
          })
          .join("");
    t.innerHTML = `<div class="sys ops">${E(a.title)}${q("ops")}
      <div class="ck"><div><span>${a.k[0]}</span><b>49 / 52</b></div><div><span>${a.k[1]}</span><b>3</b></div><div><span>${a.k[2]}</span><b>11</b></div><div class="ops-wait"><span>${a.k[3]}</span><b>${waiting}</b></div></div>
      <div class="fx-card"><h4>${a.apT}</h4><ul class="ops-ap">${a.ap
        .map(
          (r, i) =>
            `<li data-i="${i}"><span class="ops-av">${ini(r.who)}</span><div class="ops-req"><b>${r.who}</b><span>${r.what}</span><small>${r.note}</small></div><div class="dbtns"><button type="button" class="btn primary sm" data-c="ok">${a.approve}</button><button type="button" class="btn ghost sm" data-c="no">${a.decline}</button></div></li>`,
        )
        .join("")}</ul></div>
      <div class="fx-card"><h4>${a.tkT}<button type="button" class="btn ghost sm" data-a="ai"><span class="ai-chip">AI</span>${a.aiBtn}</button></h4><div class="ops-board">${board()}</div><div class="ops-ai"></div></div>
      <div class="ops-wa" hidden></div>
      <div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${a.sumBtn}</button><button type="button" class="btn ghost sm" data-a="reset">${s[n].demo.restart}</button></div><div class="log"><div>hr.attendance · 46 / 52 checked in · 09:00</div></div></div>`;
    const i = t.querySelector(".sys"),
      go = t.querySelector('[data-a="go"]'),
      ai = t.querySelector('[data-a="ai"]'),
      wait = t.querySelector(".ops-wait b");
    t.querySelector('[data-a="reset"]').addEventListener("click", () => {
      x(), Ops(t);
    });
    t.querySelector(".ops-ap").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-c]");
      if (!b) return;
      const li = b.closest("li"),
        r = a.ap[+li.dataset.i],
        ok = "ok" === b.dataset.c;
      li.classList.add("res"),
        (li.querySelector(".dbtns").outerHTML = `<span class="okline${ok ? "" : " no"}">${ok ? "✓ " + a.approved : "✕ " + a.declined}</span>`),
        (wait.textContent = --waiting),
        L(i, 0, 1),
        G(i, `approval.request · ${ok ? "approved" : "declined"} · ${r.short}`),
        ok && B(i, "opsOk", { what: r.short });
    });
    ai.addEventListener("click", () => {
      if (assigned) return;
      (assigned = !0), (ai.disabled = !0), L(i, 1, 2);
      const box = t.querySelector(".ops-ai");
      a.assign.forEach(([k, who], j) =>
        S(() => {
          (tasks[k][1] = who), (t.querySelector(".ops-board").innerHTML = board());
          const c = t.querySelector(`.ops-t[data-i="${k}"]`);
          c && c.classList.add("flash");
        }, e ? 0 : 350 * (j + 1)),
      );
      S(
        () => {
          (box.innerHTML = `<p class="ops-note"><span class="ai-chip">AI</span>${a.aiNote}</p><ul>${a.assign
            .map(([k, who, why]) => `<li><b>${tasks[k][0]}</b> → ${who} <small>(${why})</small></li>`)
            .join("")}</ul>`),
            G(i, "project.task · auto-assign by workload · 3 tasks"),
            B(i, "opsAi");
        },
        e ? 0 : 1300,
      );
    });
    go.addEventListener("click", () => {
      if (sent) return;
      (sent = !0), (go.disabled = !0);
      const w = t.querySelector(".ops-wa");
      G(i, "ai.summary · attendance + tasks + approvals"),
        L(i, 0, 3, () => {
          (w.hidden = !1),
            (w.innerHTML = `<p class="ops-wah">${W("wa")}<b>${a.sumT}</b></p><div class="ops-bub">${a.sum(waiting).replace(/\n/g, "<br>")}<time>${a.time}</time></div>`),
            G(i, "whatsapp.send · morning summary · manager"),
            B(i, "ops"),
            at("ops"),
            (go.hidden = !0);
        });
    });
  }
  function J(e) {
    const t = s[n].demo.clinic,
      a = [
        { b: 38, lvl: 0, now: [3, 5, 3], ai: [3, 4, 2] },
        { b: 21, lvl: 1, now: [3, 5, 3], ai: [2, 3, 2] },
        { b: 29, lvl: 2, now: [2, 4, 2], ai: [2, 3, 2] },
      ],
      o = ["#0A86B8", "#00A496", "#D97706"];
    e.innerHTML = `<div class="sys">${E(t.title)}${q("clinic")}<div class="ck"><div><span>${t.k1}</span><b>88</b></div><div><span>${t.k2}</span><b class="ck2">30</b></div><div class="ck3" hidden><span>${t.k3}</span><b>88 / 88 ✓</b></div></div><div class="shifts">${a.map((e, a) => `<div class="shift" data-i="${a}"><div class="shtop"><b>${t.shifts[a]}</b><span class="busy l${e.lvl}">${e.b} ${t.bk} · ${t.lvls[e.lvl]}</span></div><div class="bbar"><i style="width:${Math.round((e.b / 38) * 100)}%"></i></div>${e.now.map((e, a) => ((e, a, s) => `<div class="role"><span class="rname"><i style="background:${o[e]}"></i>${t.roles[e]}</span><span class="dots">${Array.from({ length: s }, () => `<svg viewBox="0 0 16 16" fill="${o[e]}"><circle cx="8" cy="4.6" r="3"/><path d="M2.4 15.2c.6-3.3 2.9-5.2 5.6-5.2s5 1.9 5.6 5.2z"/></svg>`).join("")}</span><b class="rc" data-r="${e}">${s}</b></div>`)(a, 0, e)).join("")}<div class="shnote"></div></div>`).join("")}</div><div class="sugg"><p class="h6"><span class="ai-chip">AI</span><span>${t.aiT}</span></p><p class="ph">${t.ph}</p></div><div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${t.plan}</button><button type="button" class="btn ghost sm" data-a="reset">${s[n].demo.restart}</button></div><div class="log"><div>clinic.appointment · tomorrow · 88 bookings</div></div></div>`;
    const r = e.querySelector(".sys"),
      i = e.querySelector('[data-a="go"]'),
      l = e.querySelector(".sugg");
    let d = 0,
      c = 30;
    e.querySelector('[data-a="reset"]').addEventListener("click", () => {
      x(), J(e);
    }),
      i.addEventListener("click", () => {
        0 === d
          ? ((d = 1),
            (i.disabled = !0),
            L(r, 0, 2),
            G(r, "hr.shift · current rota · 30 people"),
            G(r, "planner · cover every booking with the fewest staff"),
            a.forEach((e, a) =>
              S(
                () => {
                  const o = r.querySelector(`.shift[data-i="${a}"]`),
                    s = o.querySelectorAll(".role"),
                    n = [];
                  e.now.forEach((a, o) => {
                    const r = a - e.ai[o];
                    if (!r) return;
                    const i = s[o].querySelectorAll(".dots svg");
                    for (let e = a - r; e < a; e++) i[e].classList.add("off");
                    (s[o].querySelector(".rc").innerHTML =
                      `${a} → <span>${e.ai[o]}</span>`),
                      n.push(`${t.roles[o]} <bdi>−${r}</bdi>`),
                      (c -= r);
                  }),
                    o.classList.add("done"),
                    (o.querySelector(".shnote").innerHTML = n.length
                      ? "✓ " + n.join(" · ")
                      : t.noChange),
                    (r.querySelector(".ck2").innerHTML =
                      `30 → <span>${c}</span>`),
                    N(a + 1);
                },
                500 + 700 * a,
              ),
            ),
            S(() => {
              (r.querySelector(".ck3").hidden = !1),
                (l.innerHTML = `<p class="h6"><span class="ai-chip">AI</span><span>${t.aiT}</span></p><p class="ph" style="color:var(--ink)">${t.res}</p>`),
                (i.disabled = !1),
                (i.textContent = t.apply),
                at("clinic");
            }, 2700))
          : 1 === d &&
            ((d = 2),
            (i.disabled = !0),
            L(r, 3, 3, () => B(r, "clinic")),
            G(r, "hr.shift · rota updated · 23 people"),
            G(r, "whatsapp.send · new shifts to 23 staff"),
            l.insertAdjacentHTML(
              "beforeend",
              `<span class="okline">✓ ${t.applied}</span>`,
            ));
      });
  }
  function Q(e) {
    const t = s[n].demo.apps,
      a = t.caps;
    e.innerHTML = `<div class="ph3d"><div class="phw"><div class="phone3d"><div class="face front"><img src="${i}img/app1.jpg" alt="${a[0]}" width="360" height="780" decoding="async"></div><div class="face back"><img src="${i}img/app2.jpg" alt="${a[1]}" width="360" height="778" decoding="async"></div><i class="edge l"></i><i class="edge r"></i><i class="edge t"></i><i class="edge b"></i></div></div><p class="phcap" aria-live="polite"><b>${a[0]}</b>${t.hint}</p></div>`;
    const o = e.querySelector(".ph3d"),
      r = e.querySelector(".phone3d"),
      l = e.querySelector(".phcap b");
    let d = 0,
      c = 0,
      h = 0,
      p = 0,
      m = 0,
      u = !1,
      y = 0;
    const b = () => {
      r.style.setProperty("--ry", c + "deg"),
        r.style.setProperty("--rx", h + "deg");
    };
    o.addEventListener("pointerdown", (e) => {
      (u = !0),
        (y = 0),
        (p = e.clientX),
        (m = e.clientY),
        o.classList.add("held"),
        r.classList.add("drag");
      try {
        o.setPointerCapture(e.pointerId);
      } catch (e) {}
    }),
      o.addEventListener("pointermove", (e) => {
        if (!u) return;
        const t = e.clientX - p,
          a = e.clientY - m;
        (y = Math.max(y, Math.abs(t) + Math.abs(a))),
          (c = d + Math.max(-40, Math.min(40, 0.5 * t))),
          (h = Math.max(-14, Math.min(14, 0.15 * -a))),
          b();
      });
    const v = () => {
      u &&
        ((u = !1),
        r.classList.remove("drag"),
        o.classList.remove("held"),
        y < 8 && ((d += 180), (l.textContent = a[(d / 180) % 2 ? 1 : 0]), N(2)),
        (c = d),
        (h = 0),
        b());
    };
    o.addEventListener("pointerup", v), o.addEventListener("pointercancel", v);
  }
  const Z = t("#tabs"),
    ee = t("#dpanel");
  document.addEventListener("click", (a) => {
    const o = a.target.closest("a[data-demo]");
    if (!home || !o || !A.includes(o.dataset.demo)) return;
    a.preventDefault();
    const r = o.dataset.demo;
    mkTrack("demo-open:" + r);
    r !== $ && te(r, !1);
    t("#demos").scrollIntoView({
      behavior: e ? "auto" : "smooth",
      block: "start",
    });
    const i = Z.querySelector(`.tab[data-k="${r}"]`);
    if (i) {
      i.focus({ preventScroll: !0 });
      const l = i.parentNode,
        d = l.getBoundingClientRect(),
        c = i.getBoundingClientRect();
      (c.left < d.left || c.right > d.right) &&
        l.scrollBy({
          left:
            "rtl" === document.documentElement.dir
              ? c.right - d.right + 12
              : c.left - d.left - 12,
        });
    }
  });
  function te(a, o) {
    x(),
      ($ = a),
      Z.querySelectorAll(".tab").forEach((e) => {
        e.setAttribute("aria-selected", e.dataset.k === a),
          (e.tabIndex = e.dataset.k === a ? 0 : -1);
      });
    const r = () => {
      !(function () {
        const a = s[n].demo,
          o = a.info[$];
        t("#dinfo").innerHTML =
          `<span class="k">${o.k}</span><h3>${o.h}</h3><p>${o.p}</p><div class="hood"><b>${a.under}:</b> <span>${o.x.split(" · ").join("ar" === n ? "، " : ", ")}</span></div>${o.also ? `<p class="also">${o.also}</p>` : ""}`;
        const r = t("#dstage");
        ["mgr", "cs", "rest", "book", "odoo"].includes($)
          ? (function (t, a) {
              const o = s[n].demo[t];
              a.innerHTML = `<div class="duo"><div class="chat ${"odoo" === t ? "odoo" : "wa"}"><div class="ch"><span class="cav">${o.av}</span><div><b>${o.name}</b><small>${o.sub}</small></div></div><div class="msgs" aria-live="polite"></div><div class="opts"></div></div><div class="sys"></div></div>`;
              const r = a.querySelector(".msgs"),
                i = a.querySelector(".opts"),
                l = a.querySelector(".sys");
              let d = {},
                c = null,
                h = 0;
              const p = (e) => e.replace(/\{(\w+)\}/g, (e, t) => d[t] ?? ""),
                m = () =>
                  r.scrollTo({
                    top: r.scrollHeight,
                    behavior: e ? "auto" : "smooth",
                  }),
                u = (e, t) => {
                  const a = document.createElement("div");
                  (a.className = "msg" + (t ? " me" : "")),
                    (a.innerHTML =
                      p(e).replace(/\n/g, "<br>") +
                      `<time>${((e) => {
                        const t = Math.floor(e / 60) % 24;
                        return `${t % 12 || 12}:${String(e % 60).padStart(2, "0")} ${"ar" === n ? (t < 12 ? "ص" : "م") : t < 12 ? "AM" : "PM"}`;
                      })(o.t0 + h++)}</time>`),
                    r.appendChild(a),
                    m();
                },
                y = (e) => {
                  let t = r.querySelector(".typing");
                  e &&
                    !t &&
                    ((t = document.createElement("div")),
                    (t.className = "msg typing"),
                    (t.innerHTML = "<i></i><i></i><i></i>"),
                    r.appendChild(t),
                    m()),
                    !e && t && t.remove();
                };
              function b(a) {
                c = o.n[a];
                let s = 380;
                c.b.forEach((t) => {
                  S(() => y(!0), s),
                    (s += e ? 250 : Math.min(1400, 520 + 6 * t.length)),
                    S(() => {
                      y(!1), u(t);
                    }, s),
                    (s += 200);
                }),
                  c.fx && S(() => C[t](l, c.fx, d), s - 100),
                  c.pay &&
                    S(() => {
                      const e = r.querySelector(".msg:last-child time");
                      e &&
                        (e.insertAdjacentHTML(
                          "beforebegin",
                          `<button type="button" class="paybtn">${p(o.payL)}</button>`,
                        ),
                        m());
                    }, s),
                  S(() => {
                    i.innerHTML = c.o
                      .map(
                        (e, t) =>
                          `<button type="button" data-i="${t}">${e[0]}</button>`,
                      )
                      .join("");
                  }, s);
              }
              function v() {
                (d = {}),
                  (h = 0),
                  (c = null),
                  (r.innerHTML = ""),
                  (i.innerHTML = ""),
                  C[t](l, "reset", d),
                  b(o.start);
              }
              r.addEventListener("click", (e) => {
                const t = e.target.closest(".paybtn");
                if (!t || t.disabled || !c || !c.pay) return;
                const a = c.pay;
                (t.disabled = !0),
                  (t.textContent = o.paying),
                  S(() => {
                    (t.textContent = o.paidL), t.classList.add("done"), b(a);
                  }, 900);
              }),
                i.addEventListener("click", (e) => {
                  const t = e.target.closest("button");
                  if (!t || !c) return;
                  const a = c.o[+t.dataset.i];
                  if (((i.innerHTML = ""), "_reset" === a[1])) return x(), v();
                  a[2] && Object.assign(d, a[2]), u(a[0], !0), b(a[1]);
                }),
                v();
            })($, r)
          : {
              ops: Ops,
              loyalty: U,
              hr: X,
              clinic: J,
              phone: D,
              retail: z,
              factory: Y,
              apps: Q,
            }[$](r);
      })(),
        (ee.style.opacity = ""),
        (ee.inert = !1);
    };
    o && !e ? ((ee.style.opacity = 0), (ee.inert = !0), S(r, 200)) : r();
  }
  home && (Z.addEventListener("click", (t) => {
    const a = t.target.closest(".snd");
    if (a) return (O = !O), a.setAttribute("aria-pressed", O), void (O && j());
    const o = t.target.closest(".tab");
    if (!o || o.dataset.k === $) return;
    mkTrack("demo-open:" + o.dataset.k);
    te(o.dataset.k, !0),
      innerWidth <= 720 &&
        ee.scrollIntoView({ behavior: e ? "auto" : "smooth", block: "start" });
    const L = o.parentNode,
      s = L.getBoundingClientRect(),
      n = o.getBoundingClientRect();
    (n.left < s.left || n.right > s.right) &&
      L.scrollBy({
        left: n.left < s.left ? n.left - s.left - 12 : n.right - s.right + 12,
        behavior: "smooth",
      });
  }),
    Z.addEventListener("keydown", (e) => {
      const t = e.target.closest(".tab");
      if (!t) return;
      const a = [...Z.querySelectorAll(".tab")],
        o = a.indexOf(t),
        s = "rtl" === document.documentElement.dir,
        n = {
          ArrowRight: s ? -1 : 1,
          ArrowLeft: s ? 1 : -1,
          ArrowDown: 1,
          ArrowUp: -1,
          Home: -o,
          End: a.length - 1 - o,
        }[e.key];
      if (void 0 === n) return;
      e.preventDefault();
      const r = a[(o + n + a.length) % a.length];
      r.focus(), r.click();
    }));
  // the home page has no form of its own: one project form lives on the contact page. What the visitor told
  // Mario goes with them in sessionStorage for this visit only, and the contact page fills it in.
  let marioNote = "";
  const toContact = () => {
    try {
      marioNote ? sessionStorage.setItem("mk-desc", marioNote) : sessionStorage.removeItem("mk-desc");
    } catch (e) {}
    location.href = ("ar" === n ? "/ar" : "") + "/contact/";
  };
  // drafts saved by the earlier home form are not kept any more
  try {
    localStorage.removeItem("mk-draft");
  } catch (e) {}
  const Ee = {
      en: {
        name: "Mario",
        sub: "AI assistant · MK Automation",
        ph: "Ask Mario anything…",
        menu: "Menu",
        greet:
          "Hi, I'm Mario. Want to see what we could build for your business?",
        greetChips: [["Talk about my business", "open"]],
        nudge: "Want a second opinion on something?",
        nudgeChips: [["Yes, let's talk", "open"]],
        opened: "Opened it for you. Tap the buttons and watch it work.",
        tips: {
          ai: "Press “Analyse with AI” and I'll read this chart for you.",
          demos: "Tap any tab and try a system. I run most of them 😉",
          contact:
            "Not sure what to write? Describe the problem in your own words. That's enough.",
        },
        wiz: {
          q1: "Happy to help. What kind of business do you have?",
          a1: [
            "Retail or shops",
            "Clinic",
            "Restaurant",
            "Factory",
            "Services company",
            "Something else",
          ],
          q2: "And where does it hurt most?",
          a2: [
            "Sales and orders",
            "Stock and branches",
            "HR and payroll",
            "Customer service",
            "Reports and numbers",
          ],
          q3: "Roughly how big is the team?",
          a3: ["Under 20", "20 to 100", "100 to 500", "More than 500"],
          msg: (e, t, a) =>
            `Business: ${e}\nTeam size: ${a}\nMain problem: ${t}\n\nWe'd like to hear how you would solve it.`,
          done: "I've written it up for you 👌 I'll take it to the contact form, where you add your details and press “Send your message”.",
          go: "Take me to the form",
        },
        explainOpen: "Open it",
        react: {
          hero: "Done. The transfer is in the ERP and the warehouse can see it. That's how I work with your system.",
          sent: "Got it, your request is with the team now 👌",
          loy: "Points added and an offer picked just for him. That's how customers come back.",
          hr: "Reviewed, then confirmed. That's how a payroll month should close.",
          cs: "Paid and saved in the CRM. I'll follow up after the visit.",
          ai: "I found three things in that chart. That's what I send managers every morning.",
          rest: "That order went straight to the kitchen. Nobody had to type it 😄",
          book: "Booked and saved in the calendar. I'll send the reminder the evening before.",
          clinic:
            "Same patients, 7 fewer people on shift. I like that kind of math.",
          phone: "That was me on the phone. I found the order in seconds.",
          odoo: "Three overdue invoices, 128,500 EGP. I can draft the reminders too.",
          retail:
            "Three transfers created. Every branch is covered for the week.",
          factory:
            "Delivered on time, and the paint arrived before it was needed.",
          ops: "Requests handled, tasks shared out, and the manager knew it all before 9:30.",
        },
        fallback:
          "Good question. Tap “Tell us your problem” and I'll take it to the contact form, so the team can answer it properly.",
        n: {
          start: {
            t: "I'm Mario, MK Automation's AI assistant. Tell me how the business runs and where it hurts, and I'll tell you what's worth doing about it.",
            c: [
              ["We still work on Excel", "ask:1"],
              ["We've outgrown our system", "ask:2"],
              ["I'm not sure what we need", "ask:3"],
              ["Show me a demo", "n:demo"],
            ],
          },
          loyalty: {
            t: "We build loyalty apps for Android and iPhone: points with every purchase, rewards and tiers, and offers the AI picks for each customer. It also finds customers who stopped coming and brings them back.",
            c: [["Try the loyalty app", "demo:loyalty"]],
          },
          time: {
            t: "It depends on the size of the project. The plan we send you gives every step a date, and you see something working every week.",
            c: [
              ["Describe my project", "w:1"],
              ["How a project goes", "go:/about/#process"],
            ],
          },
          support: {
            t: "What happens after launch depends on your project, so the team answers that directly. Tell us about it and ask.",
            c: [["Talk to a person", "n:human"]],
          },
          data: {
            t: "Where the system runs and how your data is handled are agreed for each project. The team can answer that directly.",
            c: [["Talk to a person", "n:human"]],
          },
          where: {
            t: "We're based in Cairo, Egypt. Email or WhatsApp us and we'll set up a call.",
            c: [
              ["Email us", "mail"],
              ["WhatsApp", "wa"],
            ],
          },
          cs: {
            t: "I can be your sales and support agent too. I listen to the customer's problem, suggest the fix or the product, take the payment, add them to your CRM and follow up.",
            c: [["Try it", "demo:cs"]],
          },
          build: {
            t: "We build ERP and HR systems on Odoo, clinic systems, websites, Android and iPhone apps, and assistants like me on WhatsApp and the phone. AI comes with all of them.",
            c: [
              ["See the services", "goto:#services"],
              ["Show me a demo", "n:demo"],
            ],
          },
          demo: {
            t: "Pick one and I'll open it for you:",
            c: [
              ["Sales & support agent", "demo:cs"],
              ["HR & payroll", "demo:hr"],
              ["Loyalty app", "demo:loyalty"],
              ["Factory ERP", "demo:factory"],
              ["Restaurant orders", "demo:rest"],
              ["Clinics", "demo:clinic"],
              ["Retail ERP", "demo:retail"],
              ["Phone assistant", "demo:phone"],
              ["Manager's assistant", "demo:mgr"],
            ],
          },
          ai: {
            t: "If your system is Odoo or has an API, I can read its data, answer your team, analyse the numbers and send alerts. Tell us what you use and we'll suggest where to start.",
            c: [
              ["Try the manager's assistant", "demo:mgr"],
              ["Tell us about your system", "contact:2"],
            ],
          },
          price: {
            t: "It depends on what you need. Email us a short description, and after a quick call we send a clear plan with the price and timeline, so you know everything before we start.",
            c: [
              ["Describe my project", "contact:1"],
              ["Talk to a person", "n:human"],
            ],
          },
          human: {
            t: "Sure. Write to us by email or WhatsApp and someone from the team will reply.",
            c: [
              ["Email us", "mail"],
              ["WhatsApp", "wa"],
            ],
          },
          clinic: {
            t: "Our clinic system handles bookings, patient files, doctors' schedules, HR and payroll. I also plan the shifts from tomorrow's bookings, so the clinic runs with the fewest staff.",
            c: [["Try the clinic demo", "demo:clinic"]],
          },
          hr: {
            t: "MK HR runs fingerprint attendance, shifts, payroll and leave for every branch, on Odoo 19 Community. Managers get a summary from me every morning.",
            c: [
              ["Try the HR demo", "demo:hr"],
              ["See MK HR", "go:/solutions/erp-odoo/"],
            ],
          },
          erp: {
            t: "We build ERP on Odoo Community for retail chains and factories, fitted to your branches and the way you work, with no fee per user.",
            c: [
              ["Retail ERP demo", "demo:retail"],
              ["Factory ERP demo", "demo:factory"],
              ["Why Odoo Community", "goto:#odoo"],
            ],
          },
          agents: {
            t: "That's what I do best. I answer customers on WhatsApp and the phone, take orders and bookings, and put them straight into the system.",
            c: [
              ["Restaurant demo", "demo:rest"],
              ["Phone demo", "demo:phone"],
              ["Bookings demo", "demo:book"],
            ],
          },
          web: {
            t: "We build Arabic and English websites, and apps for Android, iPhone and the web, including loyalty apps with points and rewards. This site is one of ours.",
            c: [
              ["Try the loyalty app", "demo:loyalty"],
              ["See the apps", "demo:apps"],
            ],
          },
          hello: {
            t: "Hi! What can I do for you?",
            c: [
              ["What do you build?", "n:build"],
              ["Show me a demo", "n:demo"],
              ["Talk to a person", "n:human"],
            ],
          },
        },
      },
      ar: {
        name: "ماريو",
        sub: "مساعدك الذكي · MK Automation",
        ph: "اسأل ماريو عن أي شيء…",
        menu: "القائمة",
        greet:
          "أهلاً، أنا ماريو. عايز تعرف نقدر نعمل إيه لشغلك؟",
        greetChips: [["نتكلم عن شغلي", "open"]],
        nudge: "في حاجة محتاج رأي تاني فيها؟",
        nudgeChips: [["أيوه، خلينا نتكلم", "open"]],
        opened: "فتحتهولك. اضغط على الأزرار وشوفه بيشتغل إزاي.",
        tips: {
          ai: "اضغط «حلّل بالذكاء الاصطناعي» وأنا أقرالك الرسم.",
          demos:
            "اضغط على أي تاب وجرّب النظام بنفسك. أغلبهم أنا اللي بشغّلهم 😉",
          contact: "مش عارف تكتب إيه؟ احكي المشكلة بكلامك، ده كفاية.",
        },
        wiz: {
          q1: "تحت أمرك. نشاطك إيه؟",
          a1: [
            "محلات أو تجزئة",
            "عيادة",
            "مطعم",
            "مصنع",
            "شركة خدمات",
            "حاجة تانية",
          ],
          q2: "وإيه أكتر حاجة تاعباك؟",
          a2: [
            "المبيعات والطلبات",
            "المخزون والفروع",
            "الموارد البشرية والمرتبات",
            "خدمة العملاء",
            "التقارير والأرقام",
          ],
          q3: "الفريق عندك حوالي كام؟",
          a3: ["أقل من 20", "من 20 لـ 100", "من 100 لـ 500", "أكتر من 500"],
          msg: (e, t, a) =>
            `النشاط: ${e}\nحجم الفريق: ${a}\nالمشكلة الأساسية: ${t}\n\nحابين نعرف هتحلوها إزاي.`,
          done: "كتبتلك الرسالة 👌 هوديها لفورم التواصل، تكمّل بياناتك وتدوس «ابعت رسالتك».",
          go: "ودّيني للفورم",
        },
        explainOpen: "افتحه",
        react: {
          hero: "تمام، التحويل اتسجل في النظام والمخزن شايفه. كده بشتغل مع نظامك.",
          sent: "تمام، طلبك وصل للفريق 👌",
          loy: "النقاط اتضافت، وعرض متفصّل عليه. كده العميل بيرجع تاني.",
          hr: "راجعت وبعدين أكدت. هو ده الشهر اللي بيتقفل صح.",
          cs: "اتدفع واتسجل في الـ CRM. وهتابع بعد الزيارة.",
          ai: "لقيت 3 حاجات في الرسم ده، ودي نفس الحاجات اللي ببعتها للمديرين كل يوم الصبح.",
          rest: "الأوردر راح المطبخ على طول، ومحدش كتبه بإيده 😄",
          book: "اتحجز واتسجل في التقويم، وهبعت التذكير بالليل قبل المعاد.",
          clinic: "نفس المرضى، و7 أشخاص أقل في الورديات. بحب الحسابات دي.",
          phone: "ده كان أنا على التليفون. لقيت الأوردر في ثواني.",
          odoo: "3 فواتير متأخرة بـ 128,500 جنيه. أقدر أكتب التذكيرات كمان.",
          retail: "اتعمل 3 تحويلات، وكل الفروع مغطية الأسبوع ده.",
          factory: "الطلب اتسلّم في معاده، والدهان وصل قبل ما نحتاجه.",
          ops: "الطلبات خلصت، والمهام اتوزعت، والمدير عرف كل حاجة قبل 9:30.",
        },
        fallback:
          "سؤال حلو. دوس «احكِ لنا مشكلتك» وأنا هوديه لفورم التواصل، علشان الفريق يرد عليك بالتفصيل.",
        n: {
          start: {
            t: "أنا ماريو، مساعد ذكاء اصطناعي من MK Automation. احكيلي شغلك بيمشي إزاي وإيه اللي معطّله، وأنا أقولك يستاهل تعمل إيه.",
            c: [
              ["شغلنا لسه على إكسل", "ask:1"],
              ["كبرنا على النظام الحالي", "ask:2"],
              ["مش عارف محتاج إيه", "ask:3"],
              ["وريني ديمو", "n:demo"],
            ],
          },
          loyalty: {
            t: "بنعمل تطبيقات ولاء لأندرويد وآيفون: نقاط مع كل عملية شراء، ومكافآت ومستويات، وعروض بيختارها الذكاء الاصطناعي لكل عميل. وكمان بيلاقي العملاء اللي بطّلوا ييجوا ويرجّعهم.",
            c: [["جرّب تطبيق الولاء", "demo:loyalty"]],
          },
          time: {
            t: "على حسب حجم المشروع. الخطة اللي بنبعتهالك فيها معاد لكل خطوة، وبتشوف حاجة شغالة كل أسبوع.",
            c: [
              ["ساعدني أوصف مشروعي", "w:1"],
              ["المشروع بيمشي إزاي", "go:/ar/about/#process"],
            ],
          },
          support: {
            t: "اللي بيحصل بعد التشغيل بيختلف حسب مشروعك، فالفريق هو اللي يرد عليك فيه. احكي لنا عن مشروعك واسأل.",
            c: [["عايز أكلم حد", "n:human"]],
          },
          data: {
            t: "النظام هيشتغل فين وبياناتك هتتعامل إزاي، ده بيتحدد في كل مشروع. الفريق يقدر يرد عليك فيه مباشرة.",
            c: [["عايز أكلم حد", "n:human"]],
          },
          where: {
            t: "إحنا في القاهرة. ابعتلنا إيميل أو واتساب ونحدد معاد مكالمة.",
            c: [
              ["ابعت إيميل", "mail"],
              ["واتساب", "wa"],
            ],
          },
          cs: {
            t: "أقدر أكون وكيل المبيعات وخدمة العملاء بتاعك كمان. بسمع مشكلة العميل، وأقترح الحل أو المنتج، وآخد الدفع، وأسجله في الـ CRM، وأتابع معاه.",
            c: [["جرّبها", "demo:cs"]],
          },
          build: {
            t: "بنعمل أنظمة ERP وموارد بشرية على Odoo، وأنظمة للعيادات، ومواقع وتطبيقات أندرويد وآيفون، ومساعدين زيي على واتساب والتليفون. والذكاء الاصطناعي موجود في كل ده.",
            c: [
              ["شوف الخدمات", "goto:#services"],
              ["وريني ديمو", "n:demo"],
            ],
          },
          demo: {
            t: "اختار واحد وأنا أفتحهولك:",
            c: [
              ["وكيل المبيعات والدعم", "demo:cs"],
              ["الموارد البشرية والرواتب", "demo:hr"],
              ["تطبيق الولاء", "demo:loyalty"],
              ["ERP المصانع", "demo:factory"],
              ["طلبات المطعم", "demo:rest"],
              ["العيادات", "demo:clinic"],
              ["ERP التجزئة", "demo:retail"],
              ["المساعد الهاتفي", "demo:phone"],
              ["مساعد المدير", "demo:mgr"],
            ],
          },
          ai: {
            t: "لو نظامك Odoo أو عنده API، أقدر أقرا بياناته وأرد على فريقك وأحلل الأرقام وأبعت تنبيهات. قولّنا بتستخدم إيه، وإحنا نقترح نبدأ منين.",
            c: [
              ["جرّب مساعد المدير", "demo:mgr"],
              ["احكيلنا عن نظامك", "contact:2"],
            ],
          },
          price: {
            t: "على حسب اللي محتاجه. ابعتلنا إيميل فيه وصف قصير، وبعد مكالمة سريعة هنبعتلك خطة واضحة فيها السعر والمدة، فتبقى عارف كل حاجة قبل ما نبدأ.",
            c: [
              ["احكي عن مشروعك", "contact:1"],
              ["عايز أكلم حد", "n:human"],
            ],
          },
          human: {
            t: "أكيد. ابعتلنا إيميل أو واتساب وحد من الفريق هيرد عليك.",
            c: [
              ["ابعت إيميل", "mail"],
              ["واتساب", "wa"],
            ],
          },
          clinic: {
            t: "نظام العيادات فيه الحجوزات وملفات المرضى وجداول الأطباء والموارد البشرية والرواتب. وأنا كمان بخطط الورديات من حجوزات بكرة، فالعيادة تشتغل بأقل عدد موظفين.",
            c: [["جرّب ديمو العيادات", "demo:clinic"]],
          },
          hr: {
            t: "MK HR فيه الحضور بالبصمة والورديات والرواتب والإجازات لكل الفروع، على Odoo 19 Community. والمديرين بيوصلهم مني ملخص كل صباح.",
            c: [
              ["جرّب ديمو الموارد البشرية", "demo:hr"],
              ["شوف MK HR", "go:/ar/solutions/erp-odoo/"],
            ],
          },
          erp: {
            t: "بنعمل ERP على Odoo Community لسلاسل المحلات والمصانع، متفصّل على فروعك وطريقة شغلك، ومن غير رسوم على كل مستخدم.",
            c: [
              ["ديمو ERP التجزئة", "demo:retail"],
              ["ديمو ERP المصانع", "demo:factory"],
              ["ليه Odoo Community", "goto:#odoo"],
            ],
          },
          agents: {
            t: "دي أكتر حاجة أنا شاطر فيها. برد على العملاء على واتساب والتليفون، وباخد الطلبات والحجوزات، وبسجلها في النظام على طول.",
            c: [
              ["ديمو المطعم", "demo:rest"],
              ["ديمو المكالمات", "demo:phone"],
              ["ديمو الحجوزات", "demo:book"],
            ],
          },
          web: {
            t: "بنعمل مواقع بالعربي والإنجليزي، وتطبيقات لأندرويد وآيفون والويب، منها تطبيقات الولاء بالنقاط والمكافآت. والموقع ده من شغلنا.",
            c: [
              ["جرّب تطبيق الولاء", "demo:loyalty"],
              ["شوف التطبيقات", "demo:apps"],
            ],
          },
          hello: {
            t: "أهلاً بيك! أقدر أساعدك في إيه؟",
            c: [
              ["بتعملوا إيه؟", "n:build"],
              ["وريني ديمو", "n:demo"],
              ["عايز أكلم حد", "n:human"],
            ],
          },
        },
      },
    },
    Pe = (e) =>
      e
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ى/g, "ي"),
    Ce = "a-z0-9\\u0621-\\u064A",
    Re = [
      [
        "loyalty",
        [
          "loyalty",
          "points",
          "rewards",
          "membership",
          "ولاء",
          "نقاط",
          "مكافآت",
          "مكافات",
          "عضوية",
        ],
      ],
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
      [
        "support",
        [
          "maintenance",
          "after launch",
          "support after",
          "دعم فني",
          "صيانة",
          "بعد التشغيل",
          "متابعة بعد",
        ],
      ],
      [
        "data",
        [
          "security",
          "secure",
          "privacy",
          "server",
          "hosting",
          "my data",
          "أمان",
          "خصوصية",
          "سيرفر",
          "استضافة",
          "بياناتي",
        ],
      ],
      [
        "where",
        [
          "where are you",
          "location",
          "address",
          "office",
          "cairo",
          "فين",
          "مكانكم",
          "عنوان",
          "مكتب",
          "القاهرة",
        ],
      ],
      [
        "price",
        [
          "price",
          "cost",
          "how much",
          "budget",
          "سعر",
          "اسعار",
          "تكلف",
          "كام",
          "بكام",
          "فلوس",
          "ميزاني",
        ],
      ],
      [
        "clinic",
        [
          "clinic",
          "doctor",
          "patient",
          "hospital",
          "عياد",
          "دكتور",
          "طبيب",
          "مريض",
          "مستشف",
        ],
      ],
      [
        "hr",
        [
          "hr",
          "payroll",
          "attendance",
          "salary",
          "employee",
          "موارد",
          "مرتب",
          "رواتب",
          "حضور",
          "بصم",
          "موظف",
        ],
      ],
      [
        "erp",
        [
          "erp",
          "odoo",
          "stock",
          "inventory",
          "factory",
          "manufactur",
          "retail",
          "أودو",
          "اودو",
          "مخزون",
          "مصنع",
          "مخزن",
          "فروع",
        ],
      ],
      [
        "cs",
        [
          "support",
          "customer service",
          "crm",
          "payment",
          "pay",
          "sales agent",
          "خدمة العملاء",
          "دعم",
          "دفع",
          "مبيعات",
        ],
      ],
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
      [
        "web",
        [
          "website",
          "site",
          "app",
          "mobile",
          "موقع",
          "تطبيق",
          "ابلكيشن",
          "أبلكيشن",
          "موبايل",
        ],
      ],
      [
        "ai",
        [
          "ai",
          "artificial",
          "analysis",
          "dashboard",
          "ذكاء",
          "تحليل",
          "داشبورد",
        ],
      ],
      [
        "demo",
        ["demo", "try", "example", "ديمو", "جرب", "جرّب", "تجرب", "مثال"],
      ],
      [
        "human",
        [
          "contact",
          "email",
          "talk",
          "human",
          "person",
          "call me",
          "تواصل",
          "ايميل",
          "إيميل",
          "أكلم",
          "اكلم",
          "حد",
        ],
      ],
      [
        "hello",
        [
          "hi",
          "hello",
          "hey",
          "اهلا",
          "أهلا",
          "السلام",
          "هاي",
          "مرحبا",
          "ازيك",
        ],
      ],
    ].map(([e, t]) => [
      e,
      t
        .map(Pe)
        .map((e) =>
          e.length <= 3
            ? ((e) =>
                /[\u0600-\u06FF]/.test(e)
                  ? new RegExp(
                      "(^|[^" +
                        Ce +
                        "])[وفبلك]?(?:ال|لل)?" +
                        e +
                        "($|[^" +
                        Ce +
                        "])",
                    )
                  : new RegExp(
                      "(^|[^" + Ce + "])" + e + "(?:e?s)?($|[^" + Ce + "])",
                    ))(e)
            : e,
        ),
    ]),
    We = t("#mario"),
    qe = t("#mbtn"),
    He = t("#mbub"),
    Le = t("#mbubTxt"),
    Ie = t("#mbubChips"),
    Oe = t("#mpanel"),
    Ne = t("#mmsgs"),
    je = t("#mchips"),
    Be = t("#mtext");
  // which of Mario's messages is the latest: an older one still typing must not put its buttons over a newer reply
  let mTurn = 0;
  let Fe = [],
    Ke = 0,
    Ge = 0,
    De = !1;
  const Ve = t("#mshade"),
    _e = (e, t) => Fe.push(setTimeout(e, t)),
    ze = {
      "ask:2": '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
      "ask:1":
        '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
      "n:demo":
        '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
      "ask:3": '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    },
    Ye = ([e, t], r) =>
      r && ze[t]
        ? `<button type="button" class="mchip" data-act="${t}"><svg viewBox="0 0 24 24">${ze[t]}</svg><span>${e}</span></button>`
        : "mail" === t
          ? `<a class="mchip" href="mailto:${o}?subject=${encodeURIComponent(s[n].subject)}" target="_blank" rel="noopener">${e}</a>`
          : "wa" === t
            ? `<a class="mchip" href="https://wa.me/${a}" target="_blank" rel="noopener">${e}</a>`
            : `<button type="button" class="mchip" data-act="${t}">${e}</button>`,
    Ue = () =>
      Ne.scrollTo({ top: Ne.scrollHeight, behavior: e ? "auto" : "smooth" });
  function Xe(e, t) {
    const a = document.createElement("div");
    (a.className = "mm" + (t ? " me" : "")),
      (a.textContent = e),
      Ne.appendChild(a),
      Ue();
  }
  // the first count letters show; the rest only hold their place
  function mType(box, letters, count) {
    box.textContent = letters.slice(0, count).join("");
    if (count < letters.length) box.append(Object.assign(document.createElement("span"), { className: "mrest", ariaHidden: "true", textContent: letters.slice(count).join("") }));
  }
  function Je(t, a, o) {
    const turn = ++mTurn;
    (je.innerHTML = ""), je.classList.toggle("start", !!o);
    const s = document.createElement("div");
    (s.className = "mm typing"),
      (s.innerHTML = "<i></i><i></i><i></i>"),
      _e(() => {
        Ne.appendChild(s), Ue(), We.classList.add("talk");
      }, 150),
      _e(
        () => {
          s.remove();
          const n = document.createElement("div");
          (n.className = "mm"), Ne.appendChild(n);
          const r = Array.from(t),
            i = e ? r.length : Math.max(1, Math.ceil(r.length / 45));
          let l = 0;
          // the bubble has its full size from the first word, so nothing jumps; a reply taller than the chat starts at its top
          mType(n, r, 0), (Ne.scrollTop = n.offsetHeight > Ne.clientHeight - 28 ? n.offsetTop - Ne.offsetTop - 10 : Ne.scrollHeight);
          const d = () => {
            (l = Math.min(r.length, l + i)),
              mType(n, r, l),
              l < r.length
                ? _e(d, 22)
                : (We.classList.remove("talk"),
                  turn === mTurn && (je.innerHTML = (a || []).map((e) => Ye(e, o)).join("")),
                  n.offsetHeight > Ne.clientHeight - 28 || Ue(),
                  Ze());
          };
          d();
        },
        e ? 200 : 650,
      );
  }
  function Qe(e) {
    const t = Ee[n],
      a = t.n[e];
    Je(a.t, "start" === e ? a.c : [...a.c, [t.menu, "n:start"]], "start" === e);
  }
  function Ze() {
    e ||
      (We.classList.remove("waving"),
      We.offsetWidth,
      We.classList.add("waving"),
      clearTimeout(Ze.t),
      (Ze.t = setTimeout(() => We.classList.remove("waving"), 2600)));
  }
  let et = 0,
    tt = 0;
  function at(e) {
    const t = Date.now();
    t - tt < 3e3 ||
      ((tt = t),
      We.classList.add("happy"),
      clearTimeout(et),
      (et = setTimeout(() => We.classList.remove("happy"), 2600)),
      Oe.hidden ? nt(Ee[n].react[e], null, 5500) : Ze());
  }
  function ot(e) {
    (He.hidden = !0),
      qe.classList.remove("fresh"),
      (Oe.hidden = !1),
      qe.setAttribute("aria-expanded", "true"),
      We.classList.add("open"),
      We.classList.remove("hello", "intro"),
      innerWidth <= 620 &&
        ((Ve.hidden = !1), Oe.setAttribute("aria-modal", "true"), Oe.focus({ preventScroll: !0 })),
      document.documentElement.classList.add("mario-open"),
      Ne.children.length || !1 === e || Qe("start"),
      matchMedia("(pointer: fine)").matches && Be.focus({ preventScroll: !0 });
  }
  const st = () => {
    const e = Oe.contains(document.activeElement);
    (Oe.hidden = !0),
      (Ve.hidden = !0),
      We.classList.remove("open"),
      Oe.removeAttribute("aria-modal"),
      document.documentElement.classList.remove("mario-open"),
      mRec && mDrop(),
      qe.setAttribute("aria-expanded", "false"),
      e && qe.focus({ preventScroll: !0 });
  };
  // on phones his bubble steps out of sight while it would lie over one of the page's own buttons
  const clearOfButtons = () => {
    const u = He.getBoundingClientRect();
    He.classList.toggle(
      "yield",
      innerWidth <= 620 &&
        [...document.querySelectorAll("main .s-btn")].some((b) => {
          const r = b.getBoundingClientRect();
          return r.width && r.left < u.right && r.right > u.left && r.top < u.bottom && r.bottom > u.top;
        }),
    );
  };
  addEventListener("scroll", () => He.hidden || requestAnimationFrame(clearOfButtons), { passive: !0 });
  function nt(t, a, o, s) {
    if (!Oe.hidden) return;
    if (
      innerWidth < 700 &&
      /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "")
    )
      return;
    clearTimeout(Ke),
      clearInterval(Ge),
      (Ie.innerHTML = ""),
      (He.hidden = !1),
      Ze();
    // on desktop his greeting moves beside him, as wide as fits, when that covers less of the picture at the top of the page
    We.classList.remove("side"), (He.style.maxWidth = "");
    const hero = innerWidth > 620 && !We.classList.contains("moved") ? [...document.querySelectorAll(".rig > *, .snote")] : [];
    if (hero.length) {
      (Le.textContent = t), (Ie.innerHTML = (a || []).map((e) => Ye(e)).join(""));
      const cover = () => {
        const u = He.getBoundingClientRect();
        return hero.reduce((c, el) => {
          const r = el.getBoundingClientRect();
          return c + Math.max(0, Math.min(u.right, r.right) - Math.max(u.left, r.left)) * Math.max(0, Math.min(u.bottom, r.bottom) - Math.max(u.top, r.top));
        }, 0);
      };
      let best = [cover(), ""];
      for (const w of ["480px", "460px", "450px", "440px", "400px"]) {
        if (!best[0]) break;
        We.classList.add("side"), (He.style.maxWidth = w);
        const c = cover();
        c < best[0] && (best = [c, w]);
      }
      We.classList.toggle("side", !!best[1]), (He.style.maxWidth = best[1]), (Ie.innerHTML = "");
    }
    const n = () => {
      (Le.textContent = t),
        (Ie.innerHTML = (a || []).map((e) => Ye(e)).join("")),
        (Ie.style.visibility = ""),
        We.classList.remove("talk");
    };
    if (s && !e) {
      const e = Array.from(t), chips = a;
      let i = 0;
      // the button holds its place too, unseen until he has finished
      mType(Le, e, 0),
        (Ie.innerHTML = (chips || []).map((e) => Ye(e)).join("")),
        (Ie.style.visibility = "hidden"),
        We.classList.add("talk"),
        (Ge = setInterval(() => {
          (i += 2),
            mType(Le, e, i),
            i >= e.length && (clearInterval(Ge), n());
        }, 40));
    } else n();
    clearOfButtons();
    o &&
      (Ke = setTimeout(() => {
        He.hidden = !0;
      }, o));
  }
  function rt(a) {
    const o = t(a);
    // a section of the home page, asked for from another page
    if (!o) return home ? void 0 : toHome(a);
    o &&
      (innerWidth < 700 && st(),
      o.scrollIntoView({ behavior: e ? "auto" : "smooth", block: "start" }));
  }
  Ve.addEventListener("click", () => st());
  const it = {};
  [je, Ie].forEach((e) =>
    e.addEventListener("click", (t) => {
      const a = t.target.closest("button.mchip");
      a &&
        (function (e, t) {
          if ("open" === e) return void ot();
          const a = Ee[n].wiz,
            o = [Ee[n].menu, "n:start"];
          if ("w:1" === e)
            return (
              Oe.hidden && ot(!1),
              t && Xe(t, !0),
              void Je(
                a.q1,
                a.a1.map((e, t) => [e, "w2:" + t]),
              )
            );
          if (e.startsWith("w2:"))
            return (
              (it.b = a.a1[+e.slice(3)]),
              Xe(t, !0),
              void Je(
                a.q2,
                a.a2.map((e, t) => [e, "w3:" + t]),
              )
            );
          if (e.startsWith("w3:"))
            return (
              (it.a = a.a2[+e.slice(3)]),
              Xe(t, !0),
              void Je(
                a.q3,
                a.a3.map((e, t) => [e, "w4:" + t]),
              )
            );
          if (e.startsWith("w4:")) {
            (it.z = a.a3[+e.slice(3)]), Xe(t, !0);
            const s = a.msg(it.b, it.a, it.z);
            marioNote = marioNote && !marioNote.includes(s) ? marioNote + "\n\n" + s : s;
            return void Je(a.done, [[a.go, "contact:-1"], o]);
          }
          if ("explain" === e) {
            t && Xe(t, !0);
            const e = s[n].demo.info[$];
            return void Je(`${e.h}. ${e.p}`, [
              [Ee[n].explainOpen, "goto:#demos"],
              o,
            ]);
          }
          if (e.startsWith("n:"))
            return Oe.hidden && ot(!1), t && Xe(t, !0), void Qe(e.slice(2));
          // an opening chip is the visitor's own sentence, so it goes to Mario as a message and the diagnosis starts
          if (e.startsWith("ask:")) {
            Oe.hidden && ot(!1), (je.innerHTML = ""), Xe(t, !0);
            const api = document.getElementById("mario").dataset.api;
            return void (api ? mAsk(api, t) : mLocal(t));
          }
          if (e.startsWith("demo:")) {
            const a = e.slice(5);
            if (!home) return toHome("#demo-" + a);
            return (
              Oe.hidden && ot(!1),
              t && Xe(t, !0),
              rt("#demos"),
              mkTrack("demo-open:" + a),
              a !== $ && te(a, !0),
              void Je(Ee[n].opened, [[Ee[n].menu, "n:start"]])
            );
          }
          if ("revoice" === e) return void (mLastVoice && mSendVoice(mLastVoice));
          if ("retry" === e) {
            // asks the same question again, once the AI may be back
            const api = document.getElementById("mario").dataset.api;
            return void (api && mLastQ && (Xe(mLastQ, !0), mAsk(api, mLastQ)));
          }
          if (e.startsWith("goto:")) rt(e.slice(5));
          else if (e.startsWith("go:")) location.href = e.slice(3);
          else if (e.startsWith("contact:")) toContact();
        })(
          a.dataset.act,
          e === je || /^(n:|demo:|w:|ask:)/.test(a.dataset.act) ? a.textContent : "",
        );
    }),
  ),
    qe.addEventListener("click", () => {
      Oe.hidden ? ot() : st();
    }),
    t("#mClose").addEventListener("click", st),
    t("#mbubX").addEventListener("click", () => {
      He.hidden = !0;
    }),
    // tapping Mario's words does what the button under them does
    Le.addEventListener("click", () => {
      const chip = Ie.querySelector("button");
      chip ? chip.click() : ot();
    }),
    addEventListener("keydown", (e) => {
      "Escape" === e.key && (st(), (He.hidden = !0));
      // on phones the chat covers the page, so Tab stays inside it; on wide screens it sits beside the page
      if ("Tab" !== e.key || Oe.hidden || !Oe.hasAttribute("aria-modal")) return;
      const f = [...Oe.querySelectorAll("a[href], button, input")].filter((x) => !x.disabled && x.getClientRects().length),
        at = document.activeElement,
        out = !Oe.contains(at) || at === Oe;
      if (e.shiftKey ? out || at === f[0] : !Oe.contains(at) || at === f[f.length - 1]) e.preventDefault(), f[e.shiftKey ? f.length - 1 : 0].focus();
    }),
    t("#mform").addEventListener("submit", (e) => {
      e.preventDefault();
      const t = Be.value.trim();
      if (!t) return;
      // sent while Mario is still answering: the words stay in the box
      if (mBusy) return void Je(mAct[n].wait, []);
      We.classList.add("asked");
      // a transcript the visitor sends (edited or not) is still a voice question
      const heard = !!mHeard;
      (mHeard = ""), (Be.value = ""), Xe(t, !0);
      const api = document.getElementById("mario").dataset.api;
      api ? mAsk(api, t, heard) : mLocal(t);
    });
  // Mario's built-in replies: keywords open a topic; anything else is kept for the contact page
  function mLocal(t) {
    const a = Pe(t),
      o = Re.find(([, e]) =>
        e.some((e) => ("string" == typeof e ? a.includes(e) : e.test(a))),
      );
    o
      ? Qe(o[0])
      : ((marioNote = marioNote ? marioNote + "\n" + t : t),
        Je(Ee[n].fallback, [
          [s[n].talk, "contact:-1"],
          [Ee[n].menu, "n:start"],
        ]));
  }
  // Mario's AI replies come from the Worker in worker/ (MARIO_API in src/layout.mjs). When it cannot answer, Mario
  // says so plainly and offers the team (the form keeps the question, WhatsApp, the menu): a scripted reply is never
  // passed off as an answer to the question
  const mHist = [];
  // a random id per page visit groups one conversation on the admin page; it says nothing about the visitor
  const mConv = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  let mBusy = !1, mLastQ = "";
  async function mAsk(api, q, voice) {
    if (mBusy) return void Je(mAct[n].wait, []);
    mTurn++, (mBusy = !0), mHist.push({ role: "user", content: q.slice(0, 800) });
    for (; mHist.length > 20; ) mHist.shift();
    const dots = document.createElement("div");
    (dots.className = "mm typing"),
      (dots.innerHTML = "<i></i><i></i><i></i>"),
      Ne.appendChild(dots),
      Ue(),
      We.classList.add("talk");
    let a = "", status = 0;
    try {
      const c = new AbortController(),
        k = setTimeout(() => c.abort(), 2e4),
        r = await fetch(api, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ v: 2, messages: mHist, lang: n, conv: mConv, page: location.pathname, voice: !!voice }),
          signal: c.signal,
        });
      clearTimeout(k), (status = r.status);
      const j = await r.json().catch(() => ({}));
      r.ok && "string" == typeof j.reply && (a = j.reply.trim());
      // the Worker removed sensitive values (an ID, a card, a password...) from the question: the page keeps the
      // cleaned copy, so they are not sent again with the next message or in a request to the team
      r.ok && "string" == typeof j.q && mHist.length && (mHist[mHist.length - 1].content = j.q.slice(0, 800));
    } catch (e) {}
    const shown = mShow(a);
    // away from the home page the demo is another page: a button offers it, so the chat is not cut off
    if (!home && mTab(shown.go)) (shown.chips = [[s[n].tryDemo + ": " + mTab(shown.go), "demo:" + shown.go]]), (shown.go = "");
    if ((dots.remove(), We.classList.remove("talk"), (mBusy = !1), !shown.text)) {
      // the question goes with the visitor to the form, so nothing they wrote is lost
      mHist.pop(), (mLastQ = q), (marioNote = !marioNote ? q : marioNote.includes(q) ? marioNote : marioNote + "\n" + q), mkTrack("mario-ai-" + (429 === status ? "busy" : "down"));
      return void Je(429 === status ? mAct[n].busy : mAct[n].down, [[mAct[n].retry, "retry"], [s[n].talk, "contact:-1"], ["WhatsApp", "wa"]]);
    }
    mHist.push({ role: "assistant", content: shown.text.slice(0, 800) }),
      mkTrack("mario-ai-reply"),
      // the conversation is the way forward: only an in-page demo becomes a button, nothing that leaves the chat for a form or page
      Je(shown.text, shown.chips.filter((c) => c[1].startsWith("demo:")));
    mWa(q), shown.team && mPulse();
    // after the reply has typed out, Mario takes the visitor to the demo, or shows the request to confirm
    if (shown.go) setTimeout(() => mGo(shown.go), 2600);
    else if (shown.lead) setTimeout(() => mLeadCard(shown.lead), 2200);
  }
  // the row under the chat: WhatsApp opens with what the visitor asked about, and the row draws the eye once when
  // Mario offers the team
  const mActs = t("#macts"), mWaBase = t("#mactWa").href;
  const mWa = (q) => {
    const u = new URL(mWaBase), last = (mHist.filter((m) => "user" === m.role).pop() || {}).content || q;
    u.searchParams.set("text", u.searchParams.get("text") + "\n" + last.slice(0, 300)), (t("#mactWa").href = u.href);
  };
  t("#mactCt").addEventListener("click", (e) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) e.preventDefault(), toContact();
  });
  const mPulse = () => {
    mActs.classList.add("pulse"), setTimeout(() => mActs.classList.remove("pulse"), 800);
  };
  const mAct = {
    en: {
      go: "Try the system here 👇 When you're done, tap me and we'll carry on.",
      check: "Here is your request. Shall I send it to the team?",
      name: "Name", company: "Company", phone: "Phone", email: "Email", need: "Needs",
      send: "Yes, send it", edit: "Edit something",
      sent: (l) => `Done, your request is with the team. One of our consultants will contact you on ${l.phone || l.email}.`,
      failed: "I couldn't send it right now. Tap WhatsApp and the team will get your details straight away.",
      editMsg: "Sure, tell me what to change.",
      down: "Sorry, my AI answers are unavailable right now because of a temporary technical problem, so I can't study your question properly. Your question is kept: you can send it to the team with the form, message us on WhatsApp, or try again in a little while.",
      busy: "That's a lot of messages in a short time. Please wait a minute and try again, or send your request to the team directly.",
      wait: "One moment, I'm still answering your last message.",
      retry: "Try again",
      subject: "New request from Mario on the website",
    },
    ar: {
      go: "جرّب السيستم هنا 👇 ولما تخلص دوس عليّا نكمّل كلامنا.",
      check: "ده طلبك، أبعته للفريق؟",
      name: "الاسم", company: "الشركة", phone: "الموبايل", email: "الإيميل", need: "محتاج",
      send: "أيوه ابعته", edit: "عايز أعدّل",
      sent: (l) => `تمام، طلبك وصل للفريق. حد من استشاريينا هيتواصل معاك على ${l.phone || l.email}.`,
      failed: "مقدرتش أبعته دلوقتي. دوس واتساب والفريق هيوصله كلامك على طول.",
      editMsg: "تحت أمرك، قولّي أعدّل إيه.",
      down: "معلش، الردود الذكية مش متاحة دلوقتي بسبب مشكلة تقنية مؤقتة، فمش هقدر أدرس سؤالك صح. سؤالك محفوظ: تقدر تبعته للفريق من الفورم، أو تكلمنا واتساب، أو تجرّب تاني بعد شوية.",
      busy: "رسايل كتير ورا بعض في وقت قصير. استنى دقيقة وجرّب تاني، أو ابعت طلبك للفريق مباشرة.",
      wait: "لحظة، لسه بردّ على رسالتك اللي فاتت.",
      retry: "جرّب تاني",
      subject: "طلب جديد من ماريو على الموقع",
    },
  };
  // the demo opens in the page, the chat steps aside, and Mario points at it from his bubble
  let mGuideUntil = 0; // while Mario points at a demo he stays on screen, even though the page scrolls down to it
  let mPointUntil = 0; // the same, for pointing only: a greeting does not keep him over the demos
  // only the demo's own tabs: a name such as "constructor" would otherwise pass the lookup
  const mTab = (k) => Object.prototype.hasOwnProperty.call(s[n].demo.tabs, k) && s[n].demo.tabs[k];
  function mGo(k) {
    if (!mTab(k)) return;
    if (!home) return toHome("#demo-" + k);
    (mGuideUntil = mPointUntil = Date.now() + 12e3), We.classList.remove("away");
    st(), rt("#dpanel"), k !== $ && te(k, !0), mkTrack("demo-open:" + k);
    // sections below the fold only get their real height once they render, so the first scroll can stop short;
    // check again until the demos sit where the page puts a section: under the fixed header and its own top margin
    let tries = 0;
    const settle = () => {
      const pad = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(t("#dpanel")).scrollMarginTop) || 0);
      Math.abs(t("#dpanel").getBoundingClientRect().top - pad) > 40 && tries++ < 4 && (t("#dpanel").scrollIntoView({ block: "start" }), setTimeout(settle, 400));
    };
    setTimeout(settle, 1200);
    setTimeout(() => nt(mAct[n].go, null, 9000, !0), 900);
  }
  // Mario prepares the request from the chat; nothing is sent until the visitor confirms it, and only a confirmed
  // delivery is reported as sent. Visitor details are only ever written as text.
  function mLeadCard(l) {
    const T = mAct[n], box = document.createElement("div"), list = document.createElement("dl");
    box.className = "mm mlead";
    box.append(Object.assign(document.createElement("p"), { textContent: T.check }));
    for (const [k, v] of [[T.name, l.name], [T.company, l.company], [T.phone, l.phone], [T.email, l.email], [T.need, l.summary]])
      v && list.append(Object.assign(document.createElement("dt"), { textContent: k }), Object.assign(document.createElement("dd"), { textContent: v }));
    const row = document.createElement("div"), yes = document.createElement("button"), edit = document.createElement("button");
    row.className = "mrow";
    (yes.type = edit.type = "button"), (yes.className = edit.className = "mchip"), (yes.textContent = T.send), (edit.textContent = T.edit);
    row.append(yes, edit), box.append(list, row), Ne.appendChild(box), Ue();
    edit.onclick = () => { box.remove(), Je(T.editMsg, []), Be.focus(); };
    yes.onclick = async () => {
      (yes.disabled = edit.disabled = !0), row.remove();
      // sending can take a few seconds: Mario shows he is on it, the way he does while he thinks
      const dots = document.createElement("div");
      (dots.className = "mm typing"), (dots.innerHTML = "<i></i><i></i><i></i>"), Ne.appendChild(dots), Ue();
      const ok = await mSendLead(l);
      dots.remove(), mkTrack(ok ? "mario-lead" : "mario-lead-failed");
      Je(ok ? T.sent(l) : T.failed, ok ? [[Ee[n].menu, "n:start"]] : [["WhatsApp", "wa"], [Ee[n].menu, "n:start"]]);
    };
  }
  async function mSendLead(l) {
    const root = document.getElementById("mario"), T = mAct[n];
    const said = mHist.filter((m) => "user" === m.role).map((m) => "- " + m.content).join("\n");
    // the handoff summary Mario prepared for the team, then the visitor's own words
    const message = (l.summary + (l.brief ? "\n\n" + l.brief : "") + "\n\n" + said).slice(0, 2900);
    const wait = () => (window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(2e4) : void 0);
    // both at once: the email to the team and the owner's admin list; either one arriving counts as sent
    const [form, own] = await Promise.allSettled([
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: root.dataset.form, subject: T.subject, from_name: "MK Automation website", name: l.name, company: l.company, phone: l.phone, email: l.email, solution: l.need, message }),
        signal: wait(),
      }).then(async (r) => { const j = await r.json().catch(() => ({})); return r.ok && (!0 === j.success || "true" === j.success); }),
      fetch(new URL("lead", root.dataset.api), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "mario", name: l.name, company: l.company, phone: l.phone, email: l.email, need: l.need, message, details: "Mario chat " + mConv, page: location.pathname, lang: n }),
        signal: wait(),
      }).then((r) => r.ok),
    ]);
    return ("fulfilled" === form.status && form.value) || ("fulfilled" === own.status && own.value);
  }
  // The AI may end its reply with "SHOW: <path>" for a matching demo, case study or solution. Only known paths
  // become buttons, with our own labels, so nothing the AI writes is ever put in the page as HTML or a link.
  const mShowLabels = {
    en: { projects: "See a similar project", solutions: "About this solution", pricing: "How pricing works" },
    ar: { projects: "شوف مشروع مشابه", solutions: "اعرف الحل ده", pricing: "إزاي بنسعّر" },
  };
  const mNeeds = ["custom-software", "erp-odoo", "ai-agents", "business-automation", "web-mobile", "business-intelligence", "system-integration", "not-sure"];
  function mShow(reply) {
    const paths = [];
    let go = "", lead = null;
    // the model sometimes writes these at the end of a sentence, or gives GO a page path: every one leaves the text,
    // and only known targets are acted on
    const text = reply
      // the whole request line leaves the text, even one cut short or not readable, so no details show as raw text
      .replace(/(^|[ \t])LEAD:[ \t]*(.*)$/gim, (_, s, j) => (j && (lead = lead || mLead(j.trim())), s))
      .replace(/(^|[ \t])GO:[ \t]*(\S*)/gim, (_, s, p) => ((p = /^\/#demo-([a-z]+)$/.exec(p)) && (go = go || p[1]), s))
      .replace(/(^|[ \t])SHOW:[ \t]*(.*)$/gim, (_, s, list) => (paths.push(...list.split(/[\s,]+/)), s))
      .trim();
    const chips = [], used = {};
    for (const p of paths) {
      if (p === "/pricing/" && !used.pricing) { chips.push([mShowLabels[n].pricing, "go:" + ("ar" === n ? "/ar" : "") + "/pricing/"]), (used.pricing = 1); continue; }
      const m = /^\/(?:#demo-([a-z]+)|(projects|solutions)\/([a-z0-9-]+)\/?)$/.exec(p);
      const kind = m && (m[1] ? "demo" : m[2]);
      if (!kind || used[kind] || chips.length >= 2) continue;
      if (kind === "demo") {
        const name = mTab(m[1]);
        if (!name) continue;
        chips.push([s[n].tryDemo + ": " + name, "demo:" + m[1]]);
      } else chips.push([mShowLabels[n][kind], "go:" + ("ar" === n ? "/ar" : "") + "/" + kind + "/" + m[3] + "/"]);
      used[kind] = 1;
    }
    return { text, chips: chips.slice(0, 3), go, lead, team: paths.some((p) => /^\/contact\/?$/.test(p)) || /الفريق|the team/i.test(text) && /واتساب|whatsapp|إيميل|email|مكالمة|\bcall\b/i.test(text) };
  }
  // a request the AI prepared: only a name and a phone number with enough digits, or a valid email, make it a request
  function mLead(json) {
    let o;
    try { o = JSON.parse(json); } catch (e) { return null; }
    const str = (v, max) => ("string" == typeof v ? v.trim().slice(0, max) : "");
    let phone = str(o.phone, 30).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    let email = str(o.email, 160);
    phone.replace(/\D/g, "").length < 8 && (phone = "");
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || (email = "");
    const l = { name: str(o.name, 120), company: str(o.company, 160), phone, email, need: mNeeds.includes(o.need) ? o.need : "not-sure", summary: str(o.summary, 300) };
    if (l.name.length < 2 || !(phone || email)) return null;
    l.company.length < 2 && (l.company = "ar" === n ? "مش مذكورة" : "Not given");
    // what Mario learned in the chat, for the team: only what the visitor said, empty fields left out
    l.brief = [["Stage", o.stage], ["Industry", o.industry], ["Challenge", o.challenge], ["Business impact", o.impact], ["Current systems", o.systems],
      ["First direction", o.solution], ["Related case study", o.case], ["Integrations", o.integrations], ["Open questions", o.pending], ["Timeline", o.timeline], ["Role", o.role], ["Solution confidence", o.confidence]]
      .map(([k, v]) => [k, str(v, 240)]).filter(([, v]) => v).map(([k, v]) => k + ": " + v).join("\n");
    return l;
  }
  // Mario hears: the visitor records a question, Whisper in the Worker writes it down, Mario answers in text
  const mMic = t("#mmic"),
    mVoice = {
      en: {
        mic: "Speak to Mario",
        stop: "Stop recording",
        opening: "Opening the microphone…",
        listening: "I'm listening. Press send when you finish",
        louder: "I can't hear you. Come closer to the microphone",
        left: (s) => `${s} seconds left`,
        writing: "Writing what you said",
        fix: "Not what I said",
        again: "Send it again",
        unclear: "I couldn't hear that clearly. Could you say it again, or type it?",
        blocked: "The microphone is blocked in your browser. You can type your question instead.",
        none: "I couldn't find a microphone on this device. You can type your question instead.",
        unsupported: "Voice isn't supported in this browser. You can type your question instead.",
        offline: "The connection dropped before your recording reached me. Please try again, or type your question.",
        short: "That was very short. Please speak a little longer.",
        busy: "Voice is resting for now. Please type your question and I'll answer right away.",
        wait: "One moment, I'm still answering. Tap the mic once I'm done.",
      },
      ar: {
        mic: "كلّم ماريو بصوتك",
        stop: "وقّف التسجيل",
        opening: "بفتح المايك…",
        listening: "بسمعك. لما تخلص دوس إرسال",
        louder: "مش سامعك. قرّب من المايك شوية",
        left: (s) => `فاضل ${s} ثواني`,
        writing: "بكتب اللي قلته",
        fix: "مش ده اللي قلته",
        again: "ابعت التسجيل تاني",
        unclear: "مقدرتش أسمعك كويس. ممكن تعيد كلامك أو تكتبه؟",
        blocked: "الميكروفون مقفول في المتصفح. ممكن تكتب سؤالك بدل كده.",
        none: "مش لاقي ميكروفون على الجهاز ده. ممكن تكتب سؤالك بدل كده.",
        unsupported: "المتصفح ده مش بيدعم الصوت. ممكن تكتب سؤالك بدل كده.",
        offline: "النت قطع قبل ما التسجيل يوصلني. جرّب تاني أو اكتب سؤالك.",
        short: "التسجيل قصير أوي. اتكلم شوية أطول.",
        busy: "الصوت واقف شوية دلوقتي. اكتبلي سؤالك وهرد عليك على طول.",
        wait: "ثانية، لسه برد عليك. دوس على المايك أول ما أخلص.",
      },
    };
  let mRec = null,
    mOpening = !1,
    mLastVoice = null,
    mHeard = "";
  const mBars = t("#mrecL"),
    mRecS = t("#mrecS");
  for (let i = 0; i < 28; i++) mBars.append(document.createElement("i"));
  mMic.hidden = !document.getElementById("mario").dataset.api;
  const mCanHear = () => navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder;
  // the visitor drops the recording: nothing is uploaded
  const mDrop = () => {
    (mRec.dropped = !0), "inactive" !== mRec.state && mRec.stop();
  };
  t("#mrecX").addEventListener("click", () => {
    mRec && mDrop();
  });
  // a short wait before stopping keeps the last word, which people often say while they press send
  t("#mrecOk").addEventListener("click", () => {
    mRec && !mRec.ending && ((mRec.ending = !0), setTimeout(() => mRec && "inactive" !== mRec.state && mRec.stop(), 600));
  });
  const mSay = (x) => mRecS.textContent === x || (mRecS.textContent = x);
  // the recording row takes the place of the box: "opening" while the browser asks for the microphone, then "on"
  const mMicUi = (state) => {
    const was = Oe.contains(document.activeElement) && !t("#mrecbar").hidden;
    Oe.classList.toggle("recording", !!state),
      (t("#mrecbar").hidden = !state),
      t("#mrecbar").classList.toggle("on", "on" === state),
      (t("#mrecOk").disabled = t("#mrecX").disabled = "on" !== state),
      mMic.setAttribute("aria-pressed", "on" === state);
    if ("on" === state) t("#mrecOk").focus({ preventScroll: !0 });
    else if (state) (t("#mrecT").textContent = "0:00"), [...mBars.children].forEach((b) => (b.style.transform = ""));
    else was && mMic.focus({ preventScroll: !0 });
    state && mSay(mVoice[n]["on" === state ? "listening" : "opening"]), Ue();
  };
  // speech models read 16 kHz mono; a phone's own format differs from one browser to the next, and a quiet voice is
  // brought up to a normal level. If the browser cannot read its own recording, it goes as it was recorded
  async function mWav(blob) {
    const rate = 16e3, Ctx = window.AudioContext || window.webkitAudioContext;
    let ctx;
    try {
      ctx = new Ctx();
      const src = await ctx.decodeAudioData(await blob.arrayBuffer()),
        off = new OfflineAudioContext(1, Math.ceil(src.duration * rate), rate),
        node = off.createBufferSource();
      (node.buffer = src), node.connect(off.destination), node.start();
      const pcm = (await off.startRendering()).getChannelData(0);
      let top = 0;
      for (const x of pcm) top = Math.max(top, Math.abs(x));
      const gain = top ? Math.min(8, 0.9 / top) : 1,
        v = new DataView(new ArrayBuffer(44 + pcm.length * 2)),
        word = (at, w) => [...w].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
      word(0, "RIFF"), v.setUint32(4, 36 + pcm.length * 2, !0), word(8, "WAVEfmt "), v.setUint32(16, 16, !0), v.setUint16(20, 1, !0), v.setUint16(22, 1, !0);
      v.setUint32(24, rate, !0), v.setUint32(28, rate * 2, !0), v.setUint16(32, 2, !0), v.setUint16(34, 16, !0), word(36, "data"), v.setUint32(40, pcm.length * 2, !0);
      pcm.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x * gain)) * 32767, !0));
      return new Blob([v], { type: "audio/wav" });
    } catch (e) {
      return blob;
    } finally {
      ctx && ctx.close();
    }
  }
  async function mHear(api, blob) {
    // on the visitor's side of the chat: these are their words being written
    const dots = document.createElement("div");
    (dots.className = "mm me typing"), (dots.innerHTML = "<span></span><i></i><i></i><i></i>"), (dots.firstChild.textContent = mVoice[n].writing);
    (je.innerHTML = ""), Ne.appendChild(dots), Ue();
    let text = "";
    try {
      // the server may try more than one transcriber in turn, so the page waits longer than for a typed answer
      const c = new AbortController(),
        k = setTimeout(() => c.abort(), 4e4),
        r = await fetch(new URL("transcribe", api).href + "?lang=" + n, {
          method: "POST",
          headers: { "Content-Type": blob.type },
          body: blob,
          signal: c.signal,
        });
      clearTimeout(k);
      const j = await r.json().catch(() => ({}));
      // a limit reached (429, 503) is not unclear speech: the visitor is told to type instead
      r.ok ? "string" == typeof j.text && (text = j.text.trim()) : (429 === r.status || 503 === r.status) && (text = null);
    } catch (e) {
      text = void 0; // the network failed or took too long: the speech itself may have been fine
    }
    return dots.remove(), text;
  }
  async function mSendVoice(blob) {
    const api = document.getElementById("mario").dataset.api;
    mBusy = !0;
    const text = await mHear(api, blob);
    (mBusy = !1), (mLastVoice = void 0 === text ? blob : null);
    // the connection dropped: the same recording can go again, nobody has to say it twice
    if (void 0 === text) return void Je(mVoice[n].offline, [[mVoice[n].again, "revoice"]]);
    if (null === text) return void Xe(mVoice[n].busy);
    if (!text) return void Xe(mVoice[n].unclear);
    // what was heard goes straight to Mario, as when talking to someone; it shows in the chat as the visitor's line,
    // with a way to put it back in the box when it was heard wrong. Words already in the box are kept
    const draft = Be.value;
    (mHeard = text), (Be.value = text), t("#mform").requestSubmit(), (Be.value = draft);
    const mine = [...Ne.querySelectorAll(".mm.me")].pop(), fix = document.createElement("button");
    (fix.type = "button"), (fix.className = "mfix"), (fix.textContent = mVoice[n].fix);
    fix.addEventListener("click", () => {
      (mHeard = text), (Be.value = text), fix.remove(), Be.focus(), Be.setSelectionRange(text.length, text.length);
    });
    document.querySelectorAll(".mfix").forEach((x) => x.remove()), mine.after(fix), Ue();
  }
  mMic.addEventListener("click", async () => {
    // a second tap while the browser is still asking for the microphone must not open it twice
    if (mRec || mOpening) return;
    const api = document.getElementById("mario").dataset.api;
    if (!api) return;
    // a tap while Mario is answering is not lost silently: the box says why, for a moment
    if (mBusy) {
      const ph = Be.placeholder;
      return (
        (Be.placeholder = mVoice[n].wait),
        mMic.classList.add("wait"),
        void setTimeout(() => (mMic.classList.remove("wait"), Be.placeholder === mVoice[n].wait && (Be.placeholder = ph)), 3e3)
      );
    }
    if (!mCanHear()) return void Xe(mVoice[n].unsupported);
    let stream;
    (mOpening = !0), mMicUi("opening");
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: !0, noiseSuppression: !0, autoGainControl: !0 },
      });
    } catch (e) {
      return (mOpening = !1), mMicUi(""), void Xe(mVoice[n]["NotFoundError" === e.name ? "none" : "blocked"]);
    }
    mOpening = !1;
    // the chat was closed while the browser was asking: the microphone closes with it
    if (Oe.hidden) return stream.getTracks().forEach((x) => x.stop()), void mMicUi("");
    const type =
        ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((x) =>
          MediaRecorder.isTypeSupported(x),
        ) || "",
      rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 48e3 }),
      chunks = [],
      t0 = Date.now(),
      // 60 seconds at 48 kb/s is about 360 KB, well inside the 2 MB the server accepts
      cap = setTimeout(() => "inactive" !== rec.state && rec.stop(), 6e4);
    // how loud the room gets: a recording that never rises above silence is not uploaded, because the transcriber
    // invents a sentence for it. Where the level cannot be read (no Web Audio) the recording goes as before
    let peak = -1, audio = null;
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      const an = audio.createAnalyser(), buf = new Float32Array(2048);
      audio.createMediaStreamSource(stream).connect(an);
      rec.level = () => {
        if ("running" !== audio.state) return 0;
        an.getFloatTimeDomainData(buf);
        const rms = Math.sqrt(buf.reduce((x, y) => x + y * y, 0) / buf.length);
        return (peak = Math.max(peak, rms)), rms;
      };
      audio.resume();
    } catch (e) {}
    const tick = setInterval(() => {
      const sec = Math.floor((Date.now() - t0) / 1e3), level = rec.level ? rec.level() : 0;
      t("#mrecT").textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
      mBars.append(mBars.firstElementChild), (mBars.lastElementChild.style.transform = `scaleY(${Math.min(1, 0.12 + Math.sqrt(level) * 2)})`);
      mSay(sec >= 50 ? mVoice[n].left(60 - sec) : sec >= 3 && peak >= 0 && peak < 0.008 ? mVoice[n].louder : mVoice[n].listening);
    }, 90);
    (mRec = rec),
      (rec.ondataavailable = (e) => {
        e.data && e.data.size && chunks.push(e.data);
      }),
      (rec.onstop = async () => {
        clearTimeout(cap), clearInterval(tick), audio && audio.close(), stream.getTracks().forEach((x) => x.stop()), (mRec = null), mMicUi("");
        if (rec.dropped) return;
        const blob = new Blob(chunks, { type: (rec.mimeType || type || "audio/webm").split(";")[0] });
        if (Date.now() - t0 < 700 || !blob.size) return void Xe(mVoice[n].short);
        if (peak >= 0 && peak < 0.008) return void Xe(mVoice[n].unclear);
        mSendVoice(await mWav(blob));
      }),
      // "listening" shows once the recorder really records, so the first words are not lost
      (rec.onstart = () => mMicUi("on")),
      rec.start(),
      // a microphone that sends nothing never reports a start: the row opens anyway, so it can be cancelled
      setTimeout(() => mRec === rec && t("#mrecOk").disabled && mMicUi("on"), 900),
      mkTrack("mario-voice");
  });
  // the visitor can pick Mario up and put him anywhere on the screen; the spot is kept for the next pages and visits
  {
    const KEY = "mkMarioAt";
    const place = (x, y) => {
      const w = qe.offsetWidth, h = qe.offsetHeight;
      (x = Math.max(4, Math.min(innerWidth - w - 4, x))), (y = Math.max(4, Math.min(innerHeight - h - 4, y)));
      // insetInlineEnd goes first: in Arabic it is the left side, and set last it would wipe the left just placed
      Object.assign(We.style, { insetInlineEnd: "auto", right: "auto", bottom: "auto", left: x + "px", top: y + "px" });
      // his bubble and chat open above or below him, whichever has more room
      const head = (t(".s-header") || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom;
      const up = y - head - 24, down = innerHeight - y - h - 24;
      We.style.setProperty("--mroom", Math.max(up, down) + "px");
      (He.style.maxWidth = ""),
        We.classList.remove("side"),
        We.classList.add("moved"),
        We.classList.toggle("below", down > up),
        We.classList.toggle("onleft", x + w / 2 < innerWidth / 2),
        We.classList.toggle("onright", x + w / 2 >= innerWidth / 2);
    };
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY));
    } catch {}
    Array.isArray(saved) && place(saved[0] * innerWidth, saved[1] * innerHeight);
    addEventListener("resize", () => {
      if (!We.classList.contains("moved")) return;
      const r = qe.getBoundingClientRect();
      place(r.left, r.top);
    });
    let drag = null, dragged = !1;
    qe.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      const r = qe.getBoundingClientRect();
      (drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY }), (dragged = !1);
    });
    addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      // a few pixels of wobble is still a tap
      if (!dragged && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      dragged || ((dragged = !0), qe.setPointerCapture && qe.setPointerCapture(e.pointerId), We.classList.add("dragging"));
      place(e.clientX - drag.dx, e.clientY - drag.dy);
    });
    const drop = () => {
      if (!drag) return;
      if (((drag = null), We.classList.remove("dragging"), dragged)) {
        const r = qe.getBoundingClientRect();
        try {
          localStorage.setItem(KEY, JSON.stringify([r.left / innerWidth, r.top / innerHeight]));
        } catch {}
      }
    };
    addEventListener("pointerup", drop), addEventListener("pointercancel", drop);
    // from the keyboard: Shift and an arrow key move him, 24 pixels at a time
    qe.setAttribute("aria-keyshortcuts", "Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight");
    qe.addEventListener("keydown", (e) => {
      const step = { ArrowUp: [0, -24], ArrowDown: [0, 24], ArrowLeft: [-24, 0], ArrowRight: [24, 0] }[e.key];
      if (!e.shiftKey || !step) return;
      e.preventDefault();
      const r = qe.getBoundingClientRect();
      place(r.left + step[0], r.top + step[1]);
      const q = qe.getBoundingClientRect();
      try {
        localStorage.setItem(KEY, JSON.stringify([q.left / innerWidth, q.top / innerHeight]));
      } catch {}
    });
    // putting him down is not a tap: the chat stays shut
    We.addEventListener(
      "click",
      (e) => {
        dragged && qe.contains(e.target) && ((dragged = !1), e.stopPropagation(), e.preventDefault());
      },
      !0,
    );
  }
  const lt = qe.querySelector(".pupils");
  let dt = !1,
    ct = 0,
    ht = 0;
  addEventListener(
    "pointermove",
    (e) => {
      (ct = e.clientX),
        (ht = e.clientY),
        dt ||
          ((dt = !0),
          requestAnimationFrame(() => {
            dt = !1;
            const e = qe.getBoundingClientRect(),
              t = ct - (e.left + e.width / 2),
              a = ht - (e.top + e.height / 2),
              o = Math.hypot(t, a) || 1,
              s = 4 * Math.min(1, o / 260);
            lt.setAttribute(
              "transform",
              `translate(${((t / o) * s).toFixed(2)} ${((a / o) * s).toFixed(2)})`,
            );
          }));
    },
    { passive: !0 },
  );
  const pt = () => {
    De ||
      ((De = !0),
      Oe.hidden &&
        nt(
          Ee[n].greet,
          innerWidth < 700 ? Ee[n].greetChips.slice(0, 2) : Ee[n].greetChips,
          0,
          !0,
        ));
  };
  // Mario says hello once a visit in each language, a few seconds after the page opens, and stays until closed.
  // His bubble sits in the bottom corner, clear of the headline
  let greeted = null;
  try {
    greeted = sessionStorage.getItem("mkGreeted-" + n);
    sessionStorage.setItem("mkGreeted-" + n, "1");
  } catch {}
  // while the live demos fill the screen Mario stays quiet: his greeting would cover their buttons
  const overDemos = () => {
    const r = t("#demos") && t("#demos").getBoundingClientRect();
    return !!r && r.top < innerHeight * 0.35 && r.bottom > innerHeight * 0.65;
  };
  greeted ||
    setTimeout(() => {
      if (!overDemos()) return pt();
      const later = () => overDemos() || (removeEventListener("scroll", later), pt());
      addEventListener("scroll", later, { passive: !0 });
    }, 3e3);
  // once a visit, when the reader stops after scrolling a screen or more, Mario offers help; on phones he steps back
  // on screen for it, since he hides while they scroll down
  let nudged = null;
  try {
    nudged = sessionStorage.getItem("mkNudged");
  } catch {}
  if (!nudged) {
    let idle;
    const onScroll = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (scrollY < innerHeight * 0.8 || !Oe.hidden || !He.hidden || Date.now() < mGuideUntil || overDemos()) return;
        removeEventListener("scroll", onScroll);
        try {
          sessionStorage.setItem("mkNudged", "1");
        } catch {}
        (mGuideUntil = Date.now() + 8e3), We.classList.remove("away");
        nt(Ee[n].nudge, Ee[n].nudgeChips, 0, !0);
        mkTrack("mario-nudge");
      }, 1200);
    };
    addEventListener("scroll", onScroll, { passive: !0 });
  }
  function yt(e) {
    n = e;
    const o = s[e];
    // rewriting lang and dir with the same value still restyles the whole page, so only a real switch writes them
    document.documentElement.lang !== e && (document.documentElement.lang = e),
      document.documentElement.dir !== ("ar" === e ? "rtl" : "ltr") && (document.documentElement.dir = "ar" === e ? "rtl" : "ltr"),
      r &&
        document.querySelectorAll("[data-t]").forEach((e) => {
          const t = o[e.dataset.t];
          "string" == typeof t && (e.innerHTML = t);
        }),
      home && ((t("#lang").textContent = o.langBtn),
      (t("#lang").lang = "en" === e ? "ar" : "en"),
      (() => {
        const e =
          "https://wa.me/" + a + "?text=" + encodeURIComponent(s[n].waHello);
        ["#heroWa", "#labWa"].forEach((a) => {
          const o = t(a);
          o && (o.href = e);
        });
      })(),
      u && (h.textContent = "✓ " + o.hcDone),
      c.style.removeProperty("--ry"),
      c.style.removeProperty("--rx"),
      (y = b = v = f = 0),
      t("#lang").setAttribute("aria-label", o.aLang),
      t("#nav").setAttribute("aria-label", o.aNav)),
      t("#mClose").setAttribute("aria-label", o.aClose),
      t("#mbtn").setAttribute("aria-label", o.aMario),
      t("#mbubX").setAttribute("aria-label", o.aClose),
      t("#mform button").setAttribute("aria-label", o.aSend),
      home && (function () {
        const e = s[n].demo;
        Z.innerHTML =
          demoGroups.keys
            .map(
              (g, gi) =>
                `<div class="pgroup"><p class="pglabel" id="pg${gi}">${demoGroups[n][gi]}</p><div role="tablist" aria-labelledby="pg${gi}" aria-orientation="${innerWidth > 1080 ? "vertical" : "horizontal"}">` +
                g
                  .map(
                    (t) =>
                      `<button type="button" role="tab" class="tab" data-k="${t}" aria-controls="dpanel" aria-selected="${t === $}" tabindex="${t === $ ? 0 : -1}"><span class="ti">${W(demoIcon[t])}</span><span class="tl">${e.tabs[t]}</span>${t === "ops" ? `<em class="new">${n === "ar" ? "جديد" : "New"}</em>` : ""}</button>`,
                  )
                  .join("") +
                `</div></div>`,
            )
            .join("") +
          `<button type="button" class="snd" id="snd" aria-pressed="${O}"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="off" d="M17 9l5 6M22 9l-5 6"/></svg>${e.sound}</button>`;
      })(),
      // on page load the lab draws only once it nears the screen, so its layout work stays out of the first paint
      home && (function () {
        const st = t("#dstage");
        if (r || !("IntersectionObserver" in window)) return te($, !1);
        const io = new IntersectionObserver((en) => {
          if (!en.some((x) => x.isIntersecting)) return;
          io.disconnect();
          st.childElementCount || te($, !1);
        }, { rootMargin: "800px 0px" });
        io.observe(st);
      })(),
      Fe.forEach(clearTimeout),
      (Fe = []),
      (t("#mName").textContent = Ee[n].name),
      (t("#mSub").textContent = Ee[n].sub),
      (Be.placeholder = Ee[n].ph),
      Be.setAttribute("aria-label", Ee[n].ph),
      Oe.setAttribute("aria-label", Ee[n].name),
      We.classList.remove("talk"),
      clearInterval(Ge),
      (Ne.innerHTML = ""),
      (mHist.length = 0),
      mMic.setAttribute("aria-label", mVoice[n].mic),
      (je.innerHTML = ""),
      (He.hidden = !0),
      Oe.hidden || Qe("start");
    // the page already carries its own title and description; only an in-page language switch replaces them
    if (r) {
      document.title = l[e].t;
      const d = document.querySelector('meta[name="description"]');
      d && (d.content = l[e].d);
      try {
        history.replaceState(null, "", "ar" === e ? i + "ar/" : i);
      } catch (e) {}
    }
    r = !0;
    We.hidden = !1;
    // links such as /#demo-retail from the other pages open that demo
    const dh = home && /^#demo-([a-z]+)$/.exec(location.hash);
    if (dh && A.includes(dh[1])) mkTrack("demo-open:" + dh[1]);
    if (dh && A.includes(dh[1]) && dh[1] !== $) te(dh[1], !1);
    dh && setTimeout(() => t("#demos").scrollIntoView({ block: "start" }), 60);
  }
  yt(n),
    home && t("#lang").addEventListener("click", (e) => {
      const a = t("#lang").getAttribute("href");
      (a && "#" !== a) || (e.preventDefault(), yt("en" === n ? "ar" : "en"));
    });
  // Mario stays with the reader: he floats along while they scroll, waves now and then when they stop, and takes a
  // short stroll when the page is quiet. On phones he steps aside only while the contact section is on screen,
  // so he never sits on the form.
  {
    let still, lastWave = Date.now();
    const busy = () => We.classList.contains("open") || !He.hidden;
    addEventListener(
      "scroll",
      () => {
        We.classList.add("scrolling");
        clearTimeout(still);
        still = setTimeout(() => {
          We.classList.remove("scrolling");
          if (!busy() && Date.now() - lastWave > 25e3) (lastWave = Date.now()), Ze();
        }, 350);
      },
      { passive: !0 },
    );
    setInterval(() => {
      if (document.hidden || busy() || We.classList.contains("scrolling") || We.classList.contains("waving")) return;
      We.classList.add("stroll");
      setTimeout(() => We.classList.remove("stroll"), 3200);
    }, 16e3);
  }
  // Mario steps aside while the live demos are on screen (they have their own Mario and he would cover
  // their buttons and tables), and on phones while the contact section is, so he never covers the form
  {
    const on = new Set();
    // the demos send him away only while they fill most of the screen, not while their edge passes by
    const fills = (el) => {
      const r = el.getBoundingClientRect();
      return r.top < innerHeight * 0.35 && r.bottom > innerHeight * 0.65;
    };
    const setAway = () => {
      const now = Date.now();
      We.classList.toggle(
        "away",
        !We.classList.contains("open") &&
          [...on].some((el) => (el.id === "demos" ? now > mPointUntil && fills(el) : now > mGuideUntil)),
      );
    };
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target)));
        setAway();
      },
      { threshold: 0.05 },
    );
    t("#demos") && io.observe(t("#demos"));
    // once a guided pointer ends, the next scroll puts him away again
    addEventListener("scroll", () => on.size && setAway(), { passive: true });
    innerWidth < 700 && document.querySelectorAll("#contact, #pjForm").forEach((el) => io.observe(el));
  }
})();

// solution finder on the home page: one option shown at a time, nothing is collected
(() => {
  const opts = [...document.querySelectorAll("#finder .fo")];
  if (!opts.length) return;
  const pick = (b) => {
    opts.forEach((o) => {
      const on = o === b;
      o.setAttribute("aria-pressed", on);
      document.getElementById(o.dataset.fp).classList.toggle("on", on);
    });
    // on one-column layouts the answer sits below the options, so bring it into view
    if (innerWidth <= 1080) document.getElementById(b.dataset.fp).scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  opts.forEach((b) => b.addEventListener("click", () => pick(b)));
})();
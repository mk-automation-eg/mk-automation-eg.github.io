// Insights articles (English). Body blocks: ['h', heading] | ['p', text] | ['ul', [items]].
export default [
  {
    slug: 'odoo-community-vs-enterprise',
    title: 'Odoo Community vs Enterprise: What Egyptian Businesses Should Know | MK Automation',
    desc: 'The real differences between Odoo Community and Odoo Enterprise: licence, per-user subscription, which apps are Enterprise-only, and how to decide. With official sources.',
    h1: 'Odoo Community vs Enterprise: what Egyptian businesses should know',
    lead: 'Odoo comes in two editions. Community is open source and has no per-user subscription; Enterprise is a paid subscription with more apps. Which one is right depends on the apps you need and how much you plan to customise.',
    minutes: 6,
    sol: ['erp-odoo', 'custom-software'],
    body: [
      ['h', 'The licence and the subscription'],
      [
        'p',
        'According to Odoo’s official documentation, Odoo 19 Community is released under the LGPL v3 open-source licence, while Odoo Enterprise is under the Odoo Enterprise Edition License. Odoo’s pricing page lists its paid plans per user per month, and also offers a free plan limited to one app.',
      ],
      [
        'p',
        'In practice this means Community has no licence fee that grows with your headcount. It does not mean the project is free: hosting, implementation, customisation and support still cost money, on either edition.',
      ],
      ['h', 'Apps that are Enterprise-only'],
      ['p', 'Odoo’s editions comparison marks these, among others, as Enterprise-only:'],
      [
        'ul',
        [
          'Full Accounting (Invoicing is in both editions).',
          'Payroll.',
          'Studio, the no-code customisation tool.',
          'The mobile apps.',
          'Helpdesk, Planning, Sign, Documents and Knowledge.',
          'Quality, PLM and Barcode.',
          'Subscriptions, Rental, Appointments and Approvals.',
        ],
      ],
      [
        'p',
        'Sales, purchasing, inventory, manufacturing, point of sale, CRM, invoicing, employees, attendance and time off are available in Community.',
      ],
      ['h', 'What this means for a growing Egyptian company'],
      [
        'ul',
        [
          'If you mostly need sales, stock, purchasing and invoicing across branches, Community plus targeted custom modules is usually enough, and adding staff does not add licence cost.',
          'If you need full accounting reports, payroll or the mobile apps out of the box, either budget for Enterprise or plan custom or community modules for those parts in the scope.',
          'If your team wants to build screens themselves with Studio, that is Enterprise-only.',
          'Whatever the edition, connecting to the Egyptian Tax Authority’s Electronic Invoice System depends on your registration and needs set-up per company.',
        ],
      ],
      ['h', 'How we decide with clients'],
      [
        'p',
        'We list the apps the business needs, mark which ones are Enterprise-only, and compare two totals over three years: the Enterprise subscription for your expected number of users, against the custom work needed to cover the same gaps on Community. We build on Community by default and say clearly, before you commit, when Enterprise is the better choice.',
      ],
      ['h', 'Sources'],
      [
        'p',
        'Odoo licences: <a href="https://www.odoo.com/documentation/19.0/legal/licenses.html" rel="noopener" target="_blank">odoo.com/documentation/19.0/legal/licenses</a>. Editions comparison: <a href="https://www.odoo.com/page/editions" rel="noopener" target="_blank">odoo.com/page/editions</a>. Pricing: <a href="https://www.odoo.com/pricing" rel="noopener" target="_blank">odoo.com/pricing</a>. Egyptian Tax Authority: <a href="https://www.eta.gov.eg/en/home" rel="noopener" target="_blank">eta.gov.eg</a>. Checked on 30 November 2026; editions and prices can change, so confirm on Odoo’s site before deciding.',
      ],
    ],
  },
  {
    slug: 'when-you-need-a-custom-erp',
    title: 'When Does Your Company Need a Custom ERP? | MK Automation',
    desc: 'Signs that spreadsheets and separate tools are holding your company back, when a standard ERP is enough, and when customisation is worth it.',
    h1: 'When does your company need a custom ERP?',
    lead: 'Most companies do not need software built from scratch. They need a standard ERP set up well, plus a few custom parts where their process is genuinely different. Here is how to tell which situation you are in.',
    minutes: 5,
    sol: ['erp-odoo', 'custom-software'],
    body: [
      ['h', 'Signs you have outgrown spreadsheets and separate tools'],
      [
        'ul',
        [
          'Month-end takes days because figures from sales, stock and accounts never match on the first try.',
          'You find out a branch ran out of an item from a customer, not from a report.',
          'Payroll is rebuilt by hand from attendance exports every month.',
          'Only one or two people really know how the numbers are produced.',
          'Approvals happen in chat groups and nobody can see their history.',
        ],
      ],
      [
        'p',
        'If three or more of these sound familiar, the cost of not having one shared system is already higher than you think. It shows up as staff time, stock in the wrong place and decisions made on old numbers.',
      ],
      ['h', 'When a standard ERP is enough'],
      [
        'p',
        'A standard ERP such as Odoo already covers sales, purchasing, inventory, invoicing and HR for most businesses. If your process looks like the way most companies in your sector work, configuration and good training usually get you most of the way. Customising too early adds cost and makes future upgrades harder.',
      ],
      ['h', 'When customisation is worth it'],
      [
        'ul',
        [
          'Your approvals, pricing or branch structure follow rules the standard screens cannot express.',
          'You need to connect devices or systems the ERP does not support out of the box, such as fingerprint readers or an existing point of sale database.',
          'A specific workflow is where you compete, and forcing it into a generic screen would slow your team down.',
          'Reports must combine data in a way the standard reports cannot.',
        ],
      ],
      [
        'p',
        'In these cases the right answer is usually a standard ERP plus targeted custom modules, each with automated tests, rather than a system built entirely from zero.',
      ],
      ['h', 'Questions to ask before you decide'],
      [
        'ul',
        [
          'Which three problems would the new system solve first?',
          'Who will own the system inside the company after launch?',
          'What data has to move across, and how clean is it?',
          'Which parts of our process are truly different, and which are habits?',
          'How will we know, six months later, that it worked?',
        ],
      ],
      [
        'p',
        'Answering these honestly often shrinks the project, and a smaller first phase that goes live is worth more than a large one that never does.',
      ],
    ],
  },
  {
    slug: 'ai-agents-inside-odoo',
    title: 'How AI Agents Can Work Inside Odoo | MK Automation',
    desc: 'What an AI agent connected to Odoo can safely do, how permissions and confirmation work, and where the limits are.',
    h1: 'How AI agents can work inside Odoo',
    lead: 'An AI agent connected to Odoo can answer questions and prepare actions from a chat message. Done well, it saves time without loosening control. Done badly, it becomes a back door into your data. The difference is in the design.',
    minutes: 6,
    sol: ['ai-agents', 'erp-odoo'],
    body: [
      ['h', 'What an agent actually does'],
      [
        'p',
        'A user writes a request in WhatsApp or in Odoo chat, for example asking for stock of a product in a branch, or for a quotation for a customer. The agent works out what is being asked, finds the matching records, checks what the user is allowed to see or do, and then either answers or prepares the action.',
      ],
      ['h', 'Reading versus writing'],
      [
        'p',
        'Reading a figure is low risk if the agent respects the user’s permissions. Writing is different: creating a quotation, an order or a purchase request changes your business records. A sound design shows the user a complete summary first and saves only after an explicit confirmation.',
      ],
      ['h', 'Permissions are not optional'],
      [
        'ul',
        [
          'The agent should act as the requesting user, through Odoo’s own access rights and record rules, rather than through an all-powerful technical account.',
          'Branch and company restrictions must apply to the agent exactly as they apply to the user.',
          'Integration accounts should have only the rights they need.',
          'Every action, including failed ones, should be logged.',
        ],
      ],
      ['p', 'Going around Odoo’s ORM with direct database queries may look faster, but it skips these rules entirely.'],
      ['h', 'Good first use cases'],
      [
        'ul',
        [
          'Stock and sales figures for managers on WhatsApp.',
          'Quotations prepared from a short message and confirmed before saving.',
          'Customer order status answered without staff time.',
          'A morning summary with the numbers that need attention.',
        ],
      ],
      ['h', 'Where the limits are'],
      [
        'p',
        'An agent should not answer everything. It answers from the data it is connected to, for what the user may see, and hands over to a person outside that. It should be tested on real questions from your own team before launch, and its answers reviewed regularly after.',
      ],
      [
        'p',
        'Our open-source OdooBot shows this pattern: it matches the real customer and product, shows the total with tax computed by Odoo, and saves only after the user confirms, with {{m.odoobotTests}} automated tests in CI.',
      ],
    ],
  },
  {
    slug: 'replacing-excel-with-erp',
    title: 'What to Check Before Replacing Excel With an ERP | MK Automation',
    desc: 'A practical checklist for companies moving from spreadsheets to an ERP: data, ownership, processes, training and go-live.',
    h1: 'What to check before replacing Excel with an ERP',
    lead: 'Spreadsheets are flexible, which is why companies keep them too long. Moving to an ERP goes well when you prepare a few things first.',
    minutes: 4,
    sol: ['erp-odoo', 'business-intelligence'],
    body: [
      ['h', '1. Know which files really run the business'],
      [
        'p',
        'List the spreadsheets people open every day, who updates them and what decisions depend on them. These are what the ERP must replace first.',
      ],
      ['h', '2. Clean the master data'],
      [
        'ul',
        [
          'Products: one name and code per item, no duplicates.',
          'Customers and suppliers: correct names, tax numbers and contacts.',
          'Opening balances: stock and accounts agreed with your accountant.',
        ],
      ],
      ['p', 'Bad data moved into a new system is still bad data, now harder to fix.'],
      ['h', '3. Decide what changes and what stays'],
      [
        'p',
        'Some spreadsheet habits exist only because the old tools were weak. Agree with each department which steps the ERP will handle and which ones disappear.',
      ],
      ['h', '4. Name an owner'],
      ['p', 'Every system needs someone inside the company who owns it after launch: answers questions, approves changes and keeps the data clean.'],
      ['h', '5. Train on your own data'],
      ['p', 'People learn faster when the training screens show their own products and customers. Plan training per department, close to go-live.'],
      ['h', '6. Run both for a short, defined period'],
      ['p', 'For a few weeks, compare key figures between the old files and the new system. When they match, retire the spreadsheets for good.'],
    ],
  },
  {
    slug: 'odoo-multi-branch',
    title: 'Odoo Multi-Branch Management: What Businesses Should Know | MK Automation',
    desc: 'How branches can be modelled in Odoo, what to decide about stock, access and reporting, and common mistakes to avoid.',
    h1: 'Odoo multi-branch management: what businesses should know',
    lead: 'Odoo can run many branches in one database, but there is more than one way to model them. The choice affects stock, accounting, access and reports, so it is worth making on purpose.',
    minutes: 5,
    sol: ['erp-odoo', 'system-integration'],
    body: [
      ['h', 'Branches as warehouses or as companies'],
      [
        'p',
        'A branch can be a warehouse inside one company, which keeps accounting together and makes stock transfers simple. Or it can be its own company in a multi-company set-up, which separates accounting and access more strictly. Many businesses mix the two. The right model depends on how you report, how you pay tax and how independent each branch is.',
      ],
      ['h', 'Stock and transfers'],
      [
        'ul',
        [
          'Decide whether branches order from a central warehouse or buy directly.',
          'Use reordering rules so low stock creates a purchase suggestion in time.',
          'Agree who approves transfers and how fast they must happen.',
        ],
      ],
      ['h', 'Access per branch'],
      [
        'p',
        'Branch staff should see their own branch. Managers see more. In Odoo this is done with access rights and record rules, and it should be tested: a user in one branch should not be able to read another branch’s restricted data.',
      ],
      ['h', 'Point of sale and attendance'],
      [
        'p',
        'If branches use their own point of sale software or fingerprint devices, plan how that data reaches the ERP, how often, and how it is reconciled. A nightly reconciliation catches differences while they are still small.',
      ],
      ['h', 'Reporting'],
      [
        'p',
        'Define the few numbers each manager needs per branch, and build them on reconciled data. A morning summary that people actually read beats a dashboard with fifty charts.',
      ],
      ['h', 'Common mistakes'],
      [
        'ul',
        [
          'Choosing the branch model before deciding how you will report.',
          'Giving everyone access to everything to save set-up time.',
          'Migrating stock without a physical count.',
          'Leaving point of sale data outside the ERP.',
        ],
      ],
    ],
  },
  {
    slug: 'whatsapp-ai-agents-vs-chatbots',
    title: 'WhatsApp AI Agents vs Traditional Chatbots | MK Automation',
    desc: 'How AI agents connected to your ERP differ from menu-based chatbots, what each is good for, and what we learned building both.',
    h1: 'WhatsApp AI agents vs traditional chatbots',
    lead: 'Both answer customers on WhatsApp. The difference is what happens after the first question: a traditional chatbot follows a script, while an AI agent connected to your systems can look things up and prepare real actions.',
    minutes: 5,
    sol: ['ai-agents', 'system-integration'],
    body: [
      ['h', 'What a traditional chatbot does'],
      [
        'p',
        'A menu or intent-based chatbot matches the customer’s message to one of a fixed set of intents and replies with a prepared answer or a menu. It is predictable and cheap to run, and it works well for a short list of common questions such as opening hours or prices.',
      ],
      ['h', 'What an AI agent adds'],
      [
        'ul',
        [
          'It understands free text, including Egyptian dialect and mixed Arabic and English, without a menu.',
          'It reads live data from your ERP, so stock, order status or a customer’s balance are current.',
          'It prepares actions such as an order or a booking and saves them after the customer or employee confirms.',
          'It hands over to a person when a question falls outside what it may answer.',
        ],
      ],
      ['h', 'What we learned building both'],
      [
        'p',
        'We built an intent-based reservation assistant with Rasa first. It reached 0.918 intent accuracy on held-out data, yet real customers kept writing things no intent covered. Our later production agents for ordering, bookings and management questions use language models connected to the client’s system, with confirmation before every write.',
      ],
      [
        'p',
        'The hard part was never the language model. It was matching the right customer and product, respecting each user’s permissions, and testing on the way people actually write, including spelling variations and dialect.',
      ],
      ['h', 'Which one should you choose?'],
      [
        'ul',
        [
          'A few fixed questions and no system behind them: a simple chatbot is enough.',
          'Orders, bookings, stock or account questions that depend on your data: an AI agent connected to your ERP.',
          'Many sensitive actions: an agent with strict confirmation, logging and human handover, launched on one channel first.',
        ],
      ],
      ['h', 'Costs to plan for'],
      [
        'p',
        'Besides building the agent, expect AI model usage fees and, on WhatsApp, Meta and provider message charges. Estimate them on your real message volume before launch.',
      ],
    ],
  },
  {
    slug: 'estimating-custom-software-cost',
    title: 'How to Estimate the Cost of Custom Software Development | MK Automation',
    desc: 'What actually drives the cost of a custom software or ERP project, the costs people forget, and how to get an estimate you can trust.',
    h1: 'How to estimate the cost of custom software development',
    lead: 'Ask five companies for a price on the same idea and you will get five very different numbers. Most of that gap comes from what each one assumed. Here is how to make the assumptions visible.',
    minutes: 5,
    sol: ['custom-software', 'erp-odoo'],
    body: [
      ['h', 'What drives the cost'],
      [
        'ul',
        [
          'Scope: how many processes, screens and reports the system covers.',
          'How custom it is: configuring a standard ERP costs far less than building every screen.',
          'Integrations: each system or device to connect adds design, testing and monitoring.',
          'Data migration: how much data, from how many sources, and how clean it is.',
          'Users, roles and branches: every role and branch needs access rules and testing.',
          'Quality expectations: automated tests, documentation and a staging environment take time and save more later.',
        ],
      ],
      ['h', 'The costs people forget'],
      [
        'ul',
        [
          'Cleaning and migrating data, which is often the slowest part.',
          'Training each department on its own data.',
          'Hosting, backups and monitoring after launch.',
          'Support and small changes once people start using the system.',
          'Third-party fees such as AI model usage or WhatsApp message charges.',
        ],
      ],
      ['h', 'How to get an estimate you can trust'],
      [
        'p',
        'Write down the process as it runs today, the people and roles involved, the systems to connect and three examples of documents or reports you use. Ask for the estimate split into milestones, each with what you will be able to test at the end of it.',
      ],
      [
        'p',
        'In our projects the largest surprises came from data and integrations, rarely from the screens. A point of sale database that has to reconcile with the ERP every night, or attendance devices in every branch, deserve their own line in the estimate.',
      ],
      ['h', 'Fixed price or time and materials?'],
      [
        'p',
        'A fixed price per milestone works when the scope is clear and written down. Where the scope is still uncertain, start with a short paid discovery phase that produces that written scope, then fix the price for the build. Either way, agree in advance how changes are requested and priced.',
      ],
    ],
  },
];

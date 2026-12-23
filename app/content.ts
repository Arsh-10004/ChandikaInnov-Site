// All site copy that is likely to change lives here.

export const site = {
  name: "Chandika Innov",
  url: "https://chandikainnov.com",
  email: "info@chandikainnov.com",
  phone: "+91 89010-85763",
  phoneHref: "tel:+918901085763",
  address: ["Phase 8B, Industrial Area", "Sector 74, Sahibzada Ajit Singh Nagar", "Punjab 140308"],
  map: "https://maps.app.goo.gl/67sNt5dptPLTh1zk7",
};

export type Service = {
  slug: string;
  name: string;
  /** Rendered by tools/stills.mjs; a closer cut for lists is stored as name-small.webp. */
  photo: string;
  /** The problem in the words a client would use. */
  problem: string;
  group: "Build" | "Modernize" | "Run";
  summary: string;
  intro: string;
  offers: { title: string; text: string }[];
  /** Situations in which a client should call. */
  signs: string[];
  tools?: string[];
};

export const groups = [
  { name: "Build", text: "New products, websites and AI features, designed and shipped by one team." },
  { name: "Modernize", text: "The systems you already rely on, brought up to date without stopping work." },
  { name: "Run", text: "The hosting, security and daily data work that keeps everything going." },
] as const;

export const services: Service[] = [
  {
    slug: "custom-software-development",
    photo: "/images/software.webp",
    problem: "Ready-made software never quite fits",
    name: "Software Solutions",
    group: "Build",
    summary: "Enterprise platforms, SaaS products and mobile apps built around the way you work.",
    intro:
      "We build custom, scalable and secure software: enterprise platforms, SaaS products and industry-specific applications. One team takes it from the first conversation to deployment and stays on after launch.",
    offers: [
      { title: "Web platforms and SaaS", text: "Multi-user products with accounts, roles, billing and reporting, built to grow with your customers." },
      { title: "Java and API integration", text: "Services and APIs that let separate systems share data reliably, without copy and paste." },
      { title: "Mobile apps", text: "Apps for phones and tablets that use the same data and logic as the rest of your business." },
      { title: "Rescue and extension", text: "Bug fixes, new features and CI/CD pipelines for a codebase someone else started." },
    ],
    signs: [
      "Off-the-shelf software covers most of what you need, but not the part that matters.",
      "Your team keeps a critical process alive in spreadsheets.",
      "An existing application has become slow or risky to change.",
    ],
    tools: ["Java", "C#", "Python", "Node.js", "PHP", "TypeScript", "JavaScript", "Spring Boot", ".NET", "React", "Angular", "Vue.js", "Django", "Laravel"],
  },
  {
    slug: "ai-consulting-automation",
    photo: "/images/ai.webp",
    problem: "Skilled people spend hours sorting and copying",
    name: "AI Consulting & Automation",
    group: "Build",
    summary: "AI agents and automations that take repetitive work off your team.",
    intro:
      "We find the work in your business that AI can do well, build it into the tools you already use, and keep people in charge of the decisions that need them.",
    offers: [
      { title: "Finding the right use", text: "We look at how work moves through your team and pick the tasks where automation pays off. We also tell you where it won't." },
      { title: "AI agents", text: "Agents that read requests, look things up, draft replies and update your systems, with clear limits on what they may do alone." },
      { title: "Document understanding", text: "Pull the facts you need out of emails, forms and PDFs and send them where they belong." },
      { title: "Testing and oversight", text: "Checks against real examples before launch, plus logs and approval steps once it is live." },
    ],
    signs: [
      "Skilled people spend hours sorting, copying or summarizing.",
      "Customers wait for answers that already exist somewhere in your files.",
      "You have tried an AI tool, but it never became part of daily work.",
    ],
  },
  {
    slug: "cms-solutions",
    photo: "/images/websites.webp",
    problem: "Small website changes need a developer",
    name: "WordPress Development & CMS Solutions",
    group: "Build",
    summary: "Fast, responsive websites your own team can update.",
    intro:
      "We design and build websites that look right on every screen, load quickly and are simple to edit. Your team can publish a page without calling a developer.",
    offers: [
      { title: "Custom web design", text: "A design made for your brand and your audience, not a theme with the logo swapped." },
      { title: "WordPress development", text: "Custom themes, plugins and editing screens that show your team only what they need." },
      { title: "Online stores", text: "Product pages, checkout and order handling for selling directly from your site." },
      { title: "Ongoing maintenance", text: "Updates, backups and fixes, so the site stays secure and keeps performing." },
    ],
    signs: [
      "Small text changes have to go through a developer.",
      "The site is slow, or awkward to use on a phone.",
      "Plugins and themes have not been updated for months.",
    ],
  },
  {
    slug: "erp-crm-modernization",
    photo: "/images/laptop.webp",
    problem: "Only one person knows how the old system works",
    name: "ERP/CRM Modernization",
    group: "Modernize",
    summary: "Move from an aging ERP or CRM to one your team can rely on.",
    intro:
      "Old business systems hold years of knowledge. We move that knowledge to a modern platform in planned stages, so daily work carries on while the system underneath changes.",
    offers: [
      { title: "System review", text: "A plain account of what your current system does, what depends on it and what can be retired." },
      { title: "Data migration", text: "Records cleaned, mapped and tested in trial runs before anything is switched over." },
      { title: "Staged rollout", text: "One department or function at a time, with a way back at each stage." },
      { title: "Integration", text: "Finance, sales, stock and support working from the same information." },
    ],
    signs: [
      "Only one or two people know how the system really works.",
      "The vendor no longer supports your version.",
      "The same record is typed into several systems.",
    ],
  },
  {
    slug: "salesforce-crm-customizations",
    photo: "/images/crm.webp",
    problem: "The real notes are kept outside the CRM",
    name: "Salesforce & CRM Customizations",
    group: "Modernize",
    summary: "Salesforce, Clio and Filevine shaped to fit your process.",
    intro:
      "A CRM works when it matches how your people sell, serve and manage cases. We configure, extend and connect yours until it does.",
    offers: [
      { title: "Salesforce customization", text: "Objects, automations, screens and reports that follow your process step by step." },
      { title: "Clio and Filevine", text: "Integrations for legal teams that keep matters, contacts and documents in step with other systems." },
      { title: "Connections", text: "Links between your CRM and your website, email, accounting and in-house tools." },
      { title: "Clean-up", text: "Duplicate records merged, unused fields removed and permissions put in order." },
    ],
    signs: [
      "The team keeps its real notes outside the CRM.",
      "Reports need fixing by hand before anyone trusts them.",
      "New enquiries are copied into the CRM manually.",
    ],
    tools: ["Salesforce", "Clio", "Filevine"],
  },
  {
    slug: "digitization",
    photo: "/images/digitization.webp",
    problem: "Finding a document means asking around",
    name: "Digitization",
    group: "Modernize",
    summary: "Turn paper records and manual steps into searchable, trackable data.",
    intro:
      "We take processes that live on paper, in inboxes or in one person's memory and turn them into digital workflows that anyone on the team can follow.",
    offers: [
      { title: "Document conversion", text: "Paper files scanned, read, named and organized so they can be found by searching." },
      { title: "Digital forms", text: "Forms that check entries as they are filled in and send them to the right person." },
      { title: "Approval workflows", text: "Requests that show who has them, what happens next and what was decided." },
      { title: "Records and access", text: "Sensible storage, access rights and retention for everything you digitize." },
    ],
    signs: [
      "Finding a document means asking around or opening a cabinet.",
      "Approvals stall and nobody can see where.",
      "Paper forms are typed into a system later.",
    ],
  },
  {
    slug: "cloud-transformation",
    photo: "/images/cloud.webp",
    problem: "The cloud bill keeps rising and nobody knows why",
    name: "Cloud Transformation",
    group: "Run",
    summary: "Move to the cloud with a clear plan for cost, downtime and recovery.",
    intro:
      "We plan the move, carry it out in stages and leave you with an environment your team understands. That includes what it costs and how to recover it.",
    offers: [
      { title: "Readiness review", text: "Which applications should move, which need changes first and which are better left alone." },
      { title: "Migration", text: "Applications and data moved in rehearsed steps, with downtime agreed in advance." },
      { title: "Deployment pipelines", text: "CI/CD that makes each release routine and easy to undo." },
      { title: "Monitoring and cost control", text: "Alerts for real problems and a regular look at what you are paying for." },
    ],
    signs: [
      "Your servers are due for replacement.",
      "Releases happen late at night, with everyone on standby.",
      "Your cloud bill keeps rising and nobody can explain why.",
    ],
  },
  {
    slug: "cybersecurity-compliance",
    photo: "/images/security.webp",
    problem: "A customer sent us a security questionnaire",
    name: "Cybersecurity & Compliance",
    group: "Run",
    summary: "Find the weak points, fix them and keep the evidence auditors ask for.",
    intro:
      "We review how your applications and data are protected, fix what matters most first and help you document it. Formal certification comes from an accredited auditor. We help you arrive prepared.",
    offers: [
      { title: "Security review", text: "A ranked list of weaknesses in your applications, accounts and setup, in language you can act on." },
      { title: "Fixes in the code", text: "We are developers, so we can repair what we find instead of only reporting it." },
      { title: "Access control", text: "The right people with the right access, and accounts closed when someone leaves." },
      { title: "Compliance preparation", text: "Policies, logs and records organized before the audit starts." },
    ],
    signs: [
      "A customer has sent you a security questionnaire.",
      "Former staff may still have working logins.",
      "You store personal data and are not sure who can see it.",
    ],
  },
  {
    slug: "rpa-manual-data-services",
    photo: "/images/rpa.webp",
    problem: "The same report is built by hand every week",
    name: "RPA & Manual Data Services",
    group: "Run",
    summary: "Software robots for the routine entries, people for the exceptions.",
    intro:
      "Some data work follows fixed rules and suits a software robot. Some needs a person's judgment. We provide both, so the whole job gets done.",
    offers: [
      { title: "Process automation", text: "Robots that log in, copy, compare and file across systems that have no API." },
      { title: "Data entry and processing", text: "People to handle the records that software cannot read reliably." },
      { title: "Data cleaning", text: "Duplicates, gaps and inconsistent formats found and corrected." },
      { title: "Exception handling", text: "Unclear cases are passed to a person instead of being guessed." },
    ],
    signs: [
      "The same report is assembled by hand every week.",
      "A backlog of records is waiting to be entered.",
      "Two systems must match and nothing connects them.",
    ],
  },
];

export const workflow = [
  { title: "Understand the problem", text: "We talk to the people who do the work and check what is technically possible.", get: "A plain description of what will be built", decide: "What comes first and what can wait" },
  { title: "Design it", text: "We draw the screens and plan how the system fits together.", get: "Screens and a prototype to look at", decide: "Whether this is what you meant" },
  { title: "Build in short rounds", text: "The system grows piece by piece, and you use each piece as it is ready.", get: "A working build after every round", decide: "What to change before the next one" },
  { title: "Test it", text: "We test by hand and automatically, for speed and for security.", get: "A build that has passed its checks", decide: "Whether your team is ready to use it" },
  { title: "Switch it on", text: "We install it in the cloud or on your own servers and connect your other systems.", get: "The system, running with your data", decide: "When to switch over" },
  { title: "Keep improving", text: "We monitor it, fix what comes up and add what you find you need.", get: "Support after launch", decide: "What to add next" },
];

export const values = [
  { title: "You see every build", text: "Work arrives in short rounds. You try each one and your feedback shapes the next." },
  { title: "Tested before it ships", text: "Automated and manual checks for performance and security are part of the job, not an extra." },
  { title: "Still here after launch", text: "We monitor, scale and improve what we deliver, and hand over documentation your own people can use." },
];

/** Terms the company has confirmed it will keep. Do not add to these without the owner's agreement. */
export const promises = [
  { title: "Every enquiry gets a reply", text: "Write to us about anything, large or small. Someone on the team will answer you." },
  { title: "NDA before the details", text: "If your project is confidential, we sign a non-disclosure agreement before you share it." },
  { title: "You own what you paid for", text: "Once the project is delivered and paid for, it belongs to you." },
];

export const questions = [
  { q: "What will it cost?", a: "That depends on what has to be built, which systems it must connect to and how much data has to move. Tell us about those three and we can talk about cost." },
  { q: "Who owns the finished work?", a: "You do. Once the project is delivered and paid for, it belongs to you." },
  { q: "Will you sign an NDA?", a: "Yes. Tick the box in the contact form, or ask us by email or phone, before you share any details." },
  { q: "Can you take over software someone else built?", a: "Yes. We fix bugs, add features and set up delivery pipelines for existing code." },
  { q: "What happens after launch?", a: "We offer monitoring, scaling and improvements, so the system keeps up with your business." },
  { q: "Do I need a specification?", a: "No. Describe the problem in your own words. Working out what is needed is the first step of the project." },
];

/** The words the highlighter marks in the client quotes; they must match the quote exactly. */
export const measured = "improved efficiency by 45%";

// Quoted word for word from the live site; each excerpt is a sentence from its quote and each label sums up what the client said. Do not edit without the client's consent.
export const testimonials = [
  {
    client: "Mad Connect",
    label: "On time and within budget",
    excerpt: "They delivered a robust and scalable solution that exceeded our expectations.",
    quote:
      "We recently had the pleasure of working with Yatin and his team on a complex full-stack development project. Their expertise in Java, Spring Boot, and Angular was evident from the start. They delivered a robust and scalable solution that exceeded our expectations. The team's collaborative approach and attention to detail ensured that our project was completed on time and within budget. We highly recommend Yatin for any development needs and look forward to working with them again in the future.",
  },
  {
    client: "VSFB Developers Zone Pvt. Ltd.",
    label: "Legacy systems modernized",
    excerpt: "Their team was responsive, professional, and truly collaborative.",
    quote:
      "Chandika Innov helped us modernize our legacy systems into a scalable platform that improved efficiency by 45%. Their team was responsive, professional, and truly collaborative.",
  },
  {
    client: "WebGuruz Technologies",
    label: "Bugs fixed, a new microservice built",
    excerpt: "Communication was clear, and they delivered everything on time with solid documentation.",
    quote:
      "Chandika Innov, did a great Job. They fixed key bugs, built a new microservice, added clean Blazor UI components, and set up the CI/CD pipeline smoothly. Communication was clear, and they delivered everything on time with solid documentation. Reliable and skilled developers.",
  },
  {
    client: "MindNerves Technology Services Pvt. Ltd.",
    label: "A SaaS platform in record time",
    excerpt: "The CI team delivered a robust SaaS platform in record time.",
    quote:
      "The CI team delivered a robust SaaS platform in record time. Their agile approach ensured we were always aligned.",
  },
];

/** A case study. `client` may be null when the client does not want to be named. */
export type Project = {
  slug: string;
  title: string;
  client: string | null;
  industry: string;
  image?: { src: string; alt: string };
  services: string[];
  stack: string[];
  situation: string;
  work: string[];
  /** What changed, and how it was measured. Say so if it was not measured. */
  result: string;
};

/** Add approved projects here. The case study pages and the "Our work" menu label appear by themselves. */
export const projects: Project[] = [];

export const workLabel = projects.length > 0 ? "Our work" : "Client feedback";

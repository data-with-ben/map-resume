/**
 * The one place résumé facts live. The map cards, the /resume page and the
 * PDF all read from here, so they can't disagree.
 */
export type Job = {
  title: string;
  org: string;
  where: string;
  dates: string;
  note?: string;
  bullets: string[];
};

export const person = {
  name: "Benjamin Sadick",
  role: "Full-Stack Software Engineer",
  email: "bsadick@gmail.com",
  linkedin: "linkedin.com/in/bensadick",
};

export const summary =
  "Full-stack software engineer with 8 years of professional application development experience. " +
  "I build web applications in TypeScript, React, Node.js, and .NET on AWS and Azure, from requirements through production support. " +
  "Most recently I spent about 2.5 years supporting New York State's Office of Cannabis Management, so I have worked on the regulated side of the cannabis industry.";

export const skills: { label: string; items: string }[] = [
  { label: "Frontend", items: "TypeScript, React / Next.js, JavaScript, Vue / Nuxt.js, progressive web apps" },
  { label: "Backend", items: "Node.js / Express, RESTful API design, .NET / C# / ASP.NET, Python, SQL" },
  { label: "Cloud and data", items: "AWS / SAM (serverless), Azure, PostgreSQL, MySQL, SQL Server, MongoDB, SQLite, Nginx" },
  { label: "Delivery", items: "CI/CD pipelines, Git, Scrum / Agile, dev / test / staging environments, production support and incident triage" },
  { label: "Practices", items: "AI-assisted development (Claude Code), system analysis, Domain-Driven Design, SSO integration, security best practices, technical documentation" },
];

export const jobs: Job[] = [
  {
    title: "Software Developer",
    org: "Jahnel Group",
    where: "New York",
    dates: "Dec 2021 to present",
    note: "Subcontractor to EY, supporting the NYS Office of Cannabis Management from mid-2024 to Nov 2026 (about 2.5 years); now helping build EY.ai PDLC, EY's AI-native software development framework",
    bullets: [
      "Built and maintained C# / ASP.NET backend services for New York State applications, including RESTful APIs, data access layers, and business logic, and used TypeScript on parts of the project.",
      "With another engineer, built a proximity check for the Office of Cannabis Management that shows examiners whether a location complies with the regulator's siting rules.",
      "Built React applications for other clients, and delivered full-stack work in .NET, JavaScript, and Python across several industries.",
      "Worked with business analysts and state program staff to turn requirements into technical solutions, including impact assessment for proposed changes.",
      "Built the frontend workflow integrating SSO with a client's existing authentication system.",
      "Built scalable cloud solutions on AWS and Azure, including serverless applications on AWS SAM.",
      "Configured and maintained CI/CD pipelines with senior architects for automated build, test, and deployment.",
      "Planned sprints, broke down tasks, and triaged and resolved incidents across projects.",
      "Led internal workshops and presentations on cloud technologies for fellow developers.",
    ],
  },
  {
    title: "Software Developer",
    org: "Xailand",
    where: "Seoul, South Korea",
    dates: "Jan 2020 to Dec 2021",
    bullets: [
      "With the team, designed, built, and deployed a real estate application with predictive, real-time housing estimates (Nuxt.js, Express, MySQL, AWS).",
      "Owned backups and disaster recovery for the platform. When a compromised team credential exposed our training data, our backups meant zero data loss.",
      "Set up separate development, testing, and staging environments so applications were fully tested before production.",
      "Organized the team around Scrum, running sprint planning and daily standups.",
    ],
  },
  {
    title: "Product / Tech Lead (concurrent role)",
    org: "Apollo EduTech",
    where: "Seoul, South Korea",
    dates: "Apr 2020 to Aug 2021",
    bullets: [
      "Led development of “Unicorn Ninjas,” a card game that teaches HTML and human-computer interaction, from prototype through production.",
      "Ran the Shopify site, analytics, and Kickstarter campaign, and prototyped a Nuxt.js website.",
      "Coordinated artists in Indonesia and manufacturers in China to deliver the finished product, successfully funded on Kickstarter.",
    ],
  },
  {
    title: "Software Developer",
    org: "Practicality (Consultancy / Freelance)",
    where: "Remote",
    dates: "Aug 2018 to Dec 2019",
    bullets: [
      "Designed, built, and deployed a progressive web app used by high schools and colleges in the U.S. to run wrestling competitions.",
      "Added new features to client applications to specification.",
    ],
  },
  {
    title: "Co-Organizer",
    org: "Code Seoul",
    where: "Seoul, South Korea",
    dates: "Feb 2017 to Dec 2021",
    bullets: [
      "Led workshops and meetups on JavaScript, HTML, PWAs, and programming basics, and mentored junior developers.",
    ],
  },
];

export const projects: { name: string; text: string }[] = [
  {
    name: "Map résumé",
    text: "(Dec 2026): this résumé as an interactive globe, ending on a live-filterable map of New York's licensed dispensaries from state open data. TypeScript, React, Next.js, and MapLibre, built with Claude Code.",
  },
  {
    name: "Wicked Smaht",
    text: "founder and developer (Oct 2026 to present): education app that teaches students to spot scams and cyberbullying through a simulated social media feed, with a class mode for teachers.",
  },
  { name: "Chair, FIRST LEGO League", text: "Arongen Elementary (2026 to present)." },
];

export const education: { name: string; text: string }[] = [
  { name: "A.S., Computer Science", text: "University of the People (online), 2018. GPA 3.5, honors" },
  { name: "B.S., English Literature", text: "University of Vermont, Burlington, VT, 2007" },
  { name: "AWS Certified Solutions Architect – Associate", text: "2021–2024" },
];

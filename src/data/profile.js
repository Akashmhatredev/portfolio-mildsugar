// Facts about Akash. Everything here comes from the resume
// (../Akash_Mhatre_Resume.docx) and the projects in ~/App; nothing is invented.

export const profile = {
  name: 'Akash Mhatre',
  fullName: 'Akash Sudhir Mhatre',
  title: 'Senior Full Stack Developer',
  subtitle: 'Vue.js Developer',
  location: 'Pune, India',
  email: 'mhatreakash2308@gmail.com',
  linkedin: 'https://www.linkedin.com/in/akash-sudhir-mhatre/',
  github: 'https://github.com/Akashmhatredev',
  resume: '/Akash-Mhatre-Resume.pdf',
  years: '4+',
}

export const skills = [
  { group: 'Frontend', items: ['Vue.js 3', 'JavaScript ES6+', 'Quasar', 'HTML5', 'CSS3', 'Tailwind CSS', 'GSAP', 'Lottie', 'Capacitor'] },
  { group: 'Backend', items: ['Python', 'Flask', 'Node.js', 'Django', 'REST APIs', 'WebSockets'] },
  { group: 'Database', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'] },
  { group: 'Cloud & DevOps', items: ['AWS EC2', 'Docker', 'CI/CD', 'Linux', 'PM2', 'Nginx'] },
  { group: 'Data Engineering', items: ['Databricks', 'Bronze · Silver · Gold', 'SQL', 'Data transformation', 'Data modeling'] },
]

// One line per technology: how it actually shows up in my work.
export const stackNotes = {
  'Vue.js 3': 'My main frontend. Composition API, Pinia stores and reusable component systems in CRM and SaaS modules, both learning platforms and this site.',
  'JavaScript ES6+': 'ES modules everywhere on the front end and in Node tooling, kept strict about structure without TypeScript.',
  Quasar: 'CRUD-heavy enterprise screens at Incentius: tables, forms and dialogs across the Navigator CRM and Alzain modules.',
  HTML5: 'Semantic markup, native dialogs and forms; both course apps pass axe WCAG 2.1 AA checks in CI.',
  CSS3: 'Custom properties, grid, fluid type and reduced-motion fallbacks. Most of my sites need no CSS framework.',
  'Tailwind CSS': 'Utility styling in Portfolio V2 (Tailwind 3), SQL Rush and Pocket Artillery (Tailwind 4).',
  GSAP: 'Timelines and ScrollTrigger drive this site and the scroll journey in Portfolio V2.',
  Lottie: 'Lightweight vector animation for product UI states.',
  Capacitor: 'Wrapping Vue apps as mobile builds.',
  Python: 'Flask services, data transformation and scripting. Also the subject of my Python course, which runs CPython 3.14 in the browser.',
  Flask: 'REST APIs behind the Navigator CRM and the Alzain SaaS platform, including its configurable approval workflow engine.',
  'Node.js': 'Build tooling, the GitHub profile art generator, Next.js apps and test runners.',
  Django: 'Earlier full-stack work: relational modelling and admin-heavy applications.',
  'REST APIs': 'Resource design, auth and response shaping. Optimising API handling cut CRM dashboard loads by 30–50%.',
  WebSockets: 'Realtime rooms in Cartoon Clash (Cloudflare Durable Objects) and live table subscriptions in Pocket Artillery (SpacetimeDB).',
  PostgreSQL: 'System of record for the CRM and SaaS platforms. In SQL Rush the whole game engine lives in SECURITY DEFINER functions behind RLS.',
  MySQL: 'Relational schemas for earlier applications.',
  MongoDB: 'Document storage for the Fanztar creator platform.',
  Redis: 'Caching and job queues behind dashboards and workflow automation.',
  'AWS EC2': 'Hosting Flask and Node services, with S3 for assets.',
  Docker: 'Reproducible environments for services and the SpacetimeDB module build.',
  'CI/CD': 'GitHub Actions regenerate my profile cards every 12 hours; Vercel builds every front end from main.',
  Linux: 'Ubuntu servers: packages, logs, systemd and uptime.',
  PM2: 'Process management for Node and Flask services in production.',
  Nginx: 'Reverse proxy, TLS termination and static caching in front of app servers.',
  Databricks: 'Bronze → Silver → Gold lakehouse pipelines for healthcare and AI-alert datasets of 10M+ records.',
  'Bronze · Silver · Gold': 'Raw ingest, conformed and de-duplicated Silver, business-ready Gold models. Processing latency down 60–80%.',
  SQL: 'Query optimisation, window functions and RPCs. I wrote and validated a 400-question SQL bank against real Postgres.',
  'Data transformation': 'PySpark and Spark SQL jobs with automated validation that cut manual data prep by about 70%.',
  'Data modeling': 'Dimensional models, SCD handling and MDM for enterprise reporting.',
}

export const experience = {
  role: 'Full-Stack Developer',
  company: 'Incentius',
  period: 'May 2022 – Present',
  summary:
    'Four-plus years owning architecture end to end across CRM, SaaS and healthcare data platforms: frontend, backend, DevOps and Databricks pipelines, for products serving tens of thousands of users.',
  engagements: [
    {
      id: 'navigator',
      name: 'Navigator CRM Dashboard',
      team: 'Team of 7 developers',
      stack: ['Vue 3', 'Quasar', 'Flask', 'PostgreSQL', 'ECharts'],
      points: [
        'Cut dashboard and report load times by 30–50% by optimizing SQL queries and API response handling across CRM modules serving 50–60 active business users.',
        'Reduced new-feature development effort by 25–35% by architecting reusable Vue.js component systems used across CRUD-heavy transactional modules managing 1M+ records.',
        'Sustained 99.9% uptime in production while building ECharts-based real-time analytics dashboards, collaborating directly with 10–15 client stakeholders.',
      ],
    },
    {
      id: 'alzain',
      name: 'Alzain SaaS Platform',
      team: 'Team of 5 developers',
      stack: ['Vue 3', 'Flask', 'PostgreSQL', 'Redis', 'AWS'],
      points: [
        'Cut approval turnaround time by 50–70% by designing a configurable workflow engine with digitized approval chains, used by 40–60 operational users across Finance, Inventory, Production and Management.',
        'Reduced manual accounting and reconciliation effort by 40–60% by building automation and integration processes across financial datasets of 500K–2M records.',
        'Delivered finance, stock transfer, production and inventory modules supporting daily operations at 99.9% uptime.',
      ],
    },
    {
      id: 'lakehouse',
      name: 'Databricks Lakehouse',
      team: 'Team of 2–3 engineers · client team of 15–20',
      stack: ['Databricks', 'PySpark', 'Spark SQL', 'Azure ADLS'],
      points: [
        'Cut data processing and reporting latency by 60–80% by architecting Bronze-Silver-Gold ETL pipelines in Databricks for healthcare and AI-alert datasets containing 10M+ records.',
        'Reduced manual data prep effort by about 70% by automating transformation and validation workflows, implementing SCD-based dimensional modeling for enterprise reporting.',
        'Enabled near real-time analytics for 30–50 business and analytics users.',
      ],
    },
    {
      id: 'fanztar',
      name: 'Fanztar · Web3 creator platform',
      team: 'Team of 3–4 developers',
      stack: ['Vue.js', 'Node.js', 'MongoDB'],
      points: [
        'Supported 5,000–15,000 registered users by building NFT purchase flows, creator management tools and reward/token inventory systems.',
        'Improved platform responsiveness through frontend and backend optimizations across hundreds of thousands of transaction records.',
        'Contributed to production deployment, scheduler automation and payment/reward distribution systems.',
      ],
    },
  ],
  education: [
    { degree: 'MSc Computer Science', school: 'Pune University', years: '2021–2023', grade: 'CGPA 9.18' },
    { degree: 'BSc Computer Science', school: 'Pune University', years: '2018–2021', grade: 'CGPA 8.8' },
  ],
}

export const approachSteps = [
  { id: 'idea', label: 'Idea', body: 'Business requirements first. Who uses it, what has to be true at the end of the day, and which numbers matter.' },
  { id: 'design', label: 'Design', body: 'Database design and API architecture before UI. Schemas, ownership, failure modes and the boundaries between services.' },
  { id: 'develop', label: 'Develop', body: 'Frontend implementation in Vue with reusable components, backed by typed REST contracts and small, reviewable commits.' },
  { id: 'integrate', label: 'Integrate', body: 'Wire the real systems: auth, payments, third-party data, realtime channels. The seams are where products break.' },
  { id: 'test', label: 'Test', body: 'Deterministic engine tests, database suites on PGlite, Playwright and axe runs. If it cannot be replayed, it cannot be trusted.' },
  { id: 'deploy', label: 'Deploy', body: 'Docker, Nginx, PM2 and CI/CD on AWS, or Vercel plus a Worker. Zero-downtime releases, rollback paths, then measure and optimise.' },
]

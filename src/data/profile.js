/*
  Who Tanishq is, what he has done, and how the page frames it.
  Every fact here comes from Tanishq's own CV notes and existing portfolio copy.
  Lens ids tag each item so the "Hiring for" control can highlight what fits a role.
*/

export const EMAIL = 'createwithtanishq@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/tanishq-aryan-463009399';

export const profile = {
  name: 'Tanishq Aryan',
  headline: ['Tanishq Aryan', 'runs game day.'],
  role: 'Operations, events, creator campaigns and digital products',
  lead: 'I run operations and live events, coordinate creator campaigns, and take digital products from brief to working prototype.',
  availability: 'Seven years in esports · MA Games Design, Merit · Open to roles and projects, in Gurugram or remote',
  open: 'Open to roles in Gurugram or remote, and to freelance projects.',
  status: 'Available now',
  statusWhere: 'Based in Gurugram · Remote in any time zone',
  /* Four numbers for the first screen, each one from his CV. */
  stats: [
    { value: '200K+', label: 'Rooter followers of the creator I manage' },
    { value: '107', label: 'students at Hackabury 2026' },
    { value: 'Top 10', label: 'of 60,000+ in iQOO’s national hunt' },
    { value: '4 yrs', label: 'running daily operations at IFESM' },
  ],
  mailto: `mailto:${EMAIL}?subject=${encodeURIComponent('A role or project for Tanishq')}`,
  facts: [
    { label: 'Open to', value: 'Roles and freelance projects, Gurugram or remote' },
    { label: 'In esports since', value: '2019, running scrims and lobbies' },
    { label: 'Education', value: 'MA Games Design, Merit (2026)' },
  ],
  bio:
    "I started out making comedy sketches on YouTube, then moved into esports in 2019, running scrims and lobbies for Quiditch Scrims. Since then I've coached esports teams, streamed on Rooter, managed a gaming creator's brand work and spent four years in operations at IFESM. In 2025–26 I studied for an MA in Games Design at Canterbury Christ Church University and helped run Hackabury, a 24-hour game jam. Lately I've been building digital products: T-MCU Nexus, a live Marvel watch companion I run, and three working product prototypes, for banking, healthcare and logistics, that I briefed and built with AI tools. I'm at my best where a plan meets real people: schedules, brackets, creators and crowds.",
  capabilities: [
    'Event and tournament operations',
    'Operations: workflows, schedules and admin',
    'Creator and brand campaign coordination',
    'Community engagement and team coaching',
    'Product ownership and AI-assisted prototyping',
    'Applied research and writing',
  ],
  recognition: [
    { name: 'Top 10 of 60,000+, iQOO Chief Gaming Officer Hunt', year: '2023' },
    { name: 'MA Games Design, awarded with Merit', year: '2026' },
    { name: 'Vice-president, Hackabury Society', year: '2025–26' },
  ],
  proof: [
    'Samsung Galaxy',
    'Intel Gamer Days',
    'iQOO Chief Gaming Officer Hunt',
    'Rooter',
    'Hackabury 2026',
  ],
  proofNote:
    'Brands I have collaborated with, the platform I streamed on, a national competition where I made the top 10 of 60,000+, and an event I helped run.',
};

/* Stations of the 3D world shown in the hero frame, in scroll order. */
export const heroReel = [
  { station: 'bracket', title: 'Tournaments', caption: 'Tournaments and scrims, run since 2019' },
  { station: 'jam', title: 'Live events', caption: 'Hackabury 2026: 107 students, 32 projects, 24 hours' },
  { station: 'creators', title: 'Creators and brands', caption: 'Campaigns with Samsung Galaxy and Intel' },
  { station: 'pathways', title: 'Research', caption: 'MA dissertation: 22 esports degrees, studied in full' },
];

export const lenses = [
  { id: 'all', label: 'Everything' },
  { id: 'events', label: 'Events' },
  { id: 'creators', label: 'Creators and brands' },
  { id: 'community', label: 'Community' },
  { id: 'operations', label: 'Operations' },
  { id: 'research', label: 'Games and research' },
  { id: 'product', label: 'Product and UX design' },
];

/* Presentation details for each case study, keyed by its id in portfolioData.work. */
export const workMeta = {
  9: { short: 'Hackabury 2026', kind: 'Event operations', format: '24-hour game jam, 107 students', station: 'jam', lenses: ['events', 'operations', 'community'], role: 'Vice-president, operations and planning' },
  2: { short: 'Tekken 8 system', kind: 'Tournament design', format: 'Double elimination, 12–16 players', station: 'bracket', lenses: ['events', 'operations', 'community'] },
  4: { short: 'Esports pathways', kind: 'MA dissertation', format: '22 degrees, 12,000 words', station: 'pathways', lenses: ['research'], role: 'Sole author, supervised by Tom Apperley', line: "A study of 22 UK esports degrees: how courses frame careers, compared with how the industry is actually structured." },
  1: { seoTitle: 'Sustainable Esports Organisations in India', short: 'Sustainable orgs', kind: 'Organisational model', format: 'Six pillars, India focus', station: 'pillars', lenses: ['research', 'operations'] },
  7: { short: 'Indian ecosystems', kind: 'Comparative study', format: 'Four principles for a new org', station: 'principles', lenses: ['research', 'operations'], line: "Turns comparison into design: an org structure on four principles, from formal coaching to diversified revenue." },
  3: { seoTitle: 'Mental Performance Standard for Esports', short: 'Mental performance', kind: 'Performance framework', format: 'Three core conditions', station: 'conditions', lenses: ['research', 'operations'] },
  10: { short: 'T-MCU Nexus', kind: 'Web product', format: 'Live web app, 4 languages', station: 'creators', lenses: ['community', 'creators', 'operations', 'product'], role: 'Product owner and builder', line: 'Rebuilt in December 2026 as a watch companion: 61 titles and a road to Avengers: Doomsday.' },
  13: { short: 'Relay', kind: 'Product design · Logistics', format: 'Dispatcher desk and customer tracking, working prototype', station: 'creators', product: 'relay', lenses: ['product', 'operations'], role: 'Product owner, built using AI tools', line: "Triage, own and close failed deliveries, with undo and late events handled. Working prototype, 19 automated tests." },
  12: { short: 'CarePath', kind: 'Product design · Healthcare', format: 'Patient app and scheduling desk, working prototype', station: 'creators', product: 'carepath', lenses: ['product', 'operations'], role: 'Product owner, built using AI tools', line: "Book, change or cancel without losing your slot, with a phone route. Working prototype, 15 automated tests." },
  11: { short: 'Resolve', kind: 'Product design · Fintech', format: 'Mobile app and agent desk, working prototype', station: 'creators', product: 'resolve', lenses: ['product', 'operations'], role: 'Product owner, built using AI tools', line: "From report to decision in one working prototype: 13 edge cases handled, 16 automated tests." },
  6: { short: 'FLANT', kind: 'Game concept', format: 'Co-op sci-fi survival', station: 'flant', lenses: ['research'], role: 'Planning and collaborative documentation' },
};

/*
  The line-up: every role, grouped. `when` is shown as written.
  `link` points at Tanishq's own public post where one exists.
*/
export const career = [
  {
    group: 'Events and tournaments',
    rows: [
      { role: 'Vice-president, operations and planning', org: 'Hackabury Society, CCCU', detail: '24-hour game jam', when: '2025–26', lenses: ['events', 'operations', 'community'], link: 'https://ccsu.co.uk/groups/YPGCV/hackabury' },
      { role: 'Tournament system design (MA project)', org: 'Tekken 8 collegiate prototype', detail: 'Format, ruleset, venue', when: '2025', lenses: ['events', 'operations'], home: false },
      { role: 'Co-owner, manager and host', org: 'Zainishq TDM Tournament', detail: 'Logistics and hosting', when: '2023', lenses: ['events', 'community'] },
      { role: 'Manager and host', org: 'Quiditch Scrims and Lockdown League', detail: 'Online tournaments', when: '2019–22', lenses: ['events', 'community', 'operations'] },
    ],
  },
  {
    group: 'Creators and brands',
    rows: [
      { role: 'Brand manager and content collaborator', org: 'Zainab Sultana (Rooter, 200K+)', detail: 'Content and brand collaborations', when: 'Since 2022', lenses: ['creators', 'community'], link: '#proof-zainab' },
      { role: 'Content creator', org: 'Intel Gamer Days', detail: 'Campaign content', when: '2023', lenses: ['creators'], link: '#proof-intel' },
      { role: 'Brand collaboration', org: 'Samsung Galaxy', detail: 'Brand partnership', when: '2025', lenses: ['creators'], link: '#proof-samsung' },
      { role: 'Professional streamer', org: 'Rooter', detail: 'Live gaming streams', when: '', lenses: ['creators', 'community'] },
      { role: 'Co-founder, writer and director', org: 'Comedy Day and Night (YouTube)', detail: '10K+ subscribers', when: '2016–17', lenses: ['creators'], home: false },
    ],
  },
  {
    group: 'Coaching',
    homeNote: 'Earlier: Tanzex eSports, The Soul Reapers and OPS Regen, 2022–23.',
    rows: [
      { role: 'Coach and mentor', org: 'Raze eSports', detail: 'Strategy and preparation', when: '2023–25', lenses: ['community', 'operations'] },
      { role: 'Coach', org: 'Tanzex eSports', detail: 'Team coaching', when: '2023', lenses: ['community'], home: false },
      { role: 'Coach', org: 'The Soul Reapers', detail: 'Team coaching', when: '2022–23', lenses: ['community'], home: false },
      { role: 'Coach', org: 'OPS Regen', detail: 'BGMI / PUBG Mobile', when: '2022', lenses: ['community'], home: false },
    ],
  },
  {
    group: 'Operations and campus',
    rows: [
      { role: 'Operations associate', org: 'IFESM, Visakhapatnam', detail: 'Workflows, schedules, admin', when: '2020–24', lenses: ['operations', 'product'] },
      { role: 'Amber student ambassador', org: 'Amber', detail: 'Student community', when: '2025–26', lenses: ['community'], link: '#proof-amber' },
      { role: 'Student ambassador', org: 'Canterbury Christ Church University', detail: 'Open days and events', when: '2025–26', lenses: ['community', 'events'] },
      { role: 'Top 10 finalist of 60,000+', org: 'iQOO Chief Gaming Officer Hunt', detail: 'National selection', when: '2023', lenses: ['creators', 'community'], link: 'https://community.iqoo.com/in/thread/25167' },
    ],
  },
  {
    group: 'Education',
    rows: [
      { role: 'MA Games Design, Merit', org: 'Canterbury Christ Church University, UK', detail: 'UK Level 7, 180 credits', when: '2025–26', lenses: ['research', 'product'] },
      { role: 'Certificate in Data Science', org: 'Board Infinity', detail: 'Online certificate', when: '2023', lenses: ['research', 'product'], home: false },
      { role: 'BBA', org: 'Vikram Deb Autonomous College, Odisha', detail: 'Undergraduate degree', when: '2017–20', lenses: ['operations'] },
    ],
  },
];

export const socials = [
  { platform: 'Email', url: `mailto:${EMAIL}`, text: EMAIL },
  { platform: 'LinkedIn', url: LINKEDIN, text: 'LinkedIn' },
  { platform: 'YouTube', url: 'https://youtube.com/@thetanishqaryan?si=EEdYkbTCiVYDNFbv', text: 'YouTube' },
  { platform: 'Instagram', url: 'https://www.instagram.com/thetanishqaryan?igsh=dHVkeTZzZ3pqYjQx&utm_source=qr', text: 'Instagram' },
];

/*
  What the résumé leads with for each "Hiring for" choice. Every line comes from the work above;
  nothing here is claimed that the case studies and line-up don't show.
*/
export const lensProfiles = {
  all: { role: 'Operations, events, creator campaigns and digital products' },
  events: {
    role: 'Event and tournament operations',
    summary: 'I plan and run live events and tournaments: formats, rulesets, schedules, logistics and the people on the day. Most recently I was vice-president for operations and planning at Hackabury 2026, a 24-hour game jam with 107 students.',
    capabilities: ['Event planning and operations', 'Tournament formats, rulesets and brackets', 'Hosting and running online tournaments', 'Logistics, schedules and participant communication', 'Brand collaborations at events'],
  },
  creators: {
    role: 'Creator and brand partnerships',
    summary: "Since 2022 I've managed brand work and content collaborations for the gaming creator Zainab Sultana (200K+ followers on Rooter). I've streamed on Rooter myself and worked on campaigns with Samsung Galaxy and Intel Gamer Days.",
    capabilities: ['Creator brand partnerships and content collaborations', 'Campaign coordination with brands', 'Live streaming and audience engagement', 'Writing and directing video content'],
  },
  community: {
    role: 'Community and coaching',
    summary: "I've looked after gaming communities since 2019: running scrims and lobbies, coaching esports teams, and supporting students as an ambassador.",
    capabilities: ['Community engagement and moderation', 'Esports team coaching and mentoring', 'Student ambassador and peer support', 'Running online scrims and leagues'],
  },
  operations: {
    role: 'Operations and coordination',
    summary: 'Four years running day-to-day operations at IFESM in Visakhapatnam (workflows, schedules and admin), plus the operations side of tournaments and a 24-hour game jam.',
    capabilities: ['Daily operations: workflows, schedules and admin', 'Process and tracker design', 'Event operations and logistics', 'Coordinating people across teams', 'Clear records and handovers'],
  },
  research: {
    role: 'Games research and design',
    summary: 'MA Games Design (Merit) from Canterbury Christ Church University, with a dissertation on 22 UK esports degrees, plus applied research on Indian esports organisations and a co-op game concept.',
    capabilities: ['Applied research and academic writing', 'Game design documentation', 'Comparative analysis', 'MA-level research methods'],
  },
  product: {
    role: 'Product and UX design, junior',
    summary: 'I shape digital products from the problem up: T-MCU Nexus, a live Marvel watch companion I own and run, and three working prototypes I briefed and built with AI tools: Resolve (banking), CarePath (healthcare) and Relay (logistics). I bring an operations eye for workflows, ownership and edge cases.',
    capabilities: ['Problem framing, briefs and requirements', 'Product ownership: scope and priorities', 'AI-assisted prototyping and building', 'Research-led decisions with documented trade-offs', 'Accessibility and edge-case thinking'],
  },
};

/*
  Screenshots behind the claims, shown on the home page beside what they prove. Each keeps its
  source so it can be checked. Taken on 1 December 2026; personal details and other people cropped out.
*/
export const evidence = [
  {
    id: 'zainab',
    figure: '213.5K',
    unit: 'followers on Rooter',
    title: 'Zainab Sultana, the creator I manage',
    note: 'Her verified Rooter profile. I have managed her brand work and content collaborations since 2022.',
    img: '/evidence/zainab-rooter.webp', w: 900, h: 375,
    alt: "Screenshot of Zainab's verified Rooter profile: 213.5K followers, 4 following and 403 posts.",
    source: { label: 'rooter.gg', href: 'https://www.rooter.gg/profile/1999163055' },
  },
  {
    id: 'samsung',
    figure: '341,106',
    unit: 'views on one Reel',
    title: 'My Reel for the Samsung Galaxy F36 5G',
    note: "Posted on my Instagram on 19 July 2025 for the phone's launch on Flipkart, with 1.3K likes. Instagram's figures include the Reel's paid promotion.",
    img: '/evidence/samsung-reel-insights.webp', w: 900, h: 1585,
    alt: 'Screenshot of Instagram insights for the Samsung Galaxy F36 5G Reel: 341,106 views, 1.3K likes and 288 profile visits, posted 19 July 2025.',
    source: { label: 'Instagram', href: 'https://www.instagram.com/reel/DMS18wrzQ5h/' },
  },
  {
    id: 'intel',
    figure: 'Intel',
    unit: 'Gamer Days campaign, with StreamO',
    title: 'Intel Gamer Days, September 2023',
    note: 'Campaign post on my Instagram for Intel Gamer Days (2 to 10 September), featuring me as Ravan JoD, my gaming name.',
    img: '/evidence/intel-gamer-days.webp', w: 900, h: 1180,
    alt: 'Screenshot of the Intel × StreamO Intel Gamer Days post on my Instagram, featuring me as Ravan JoD.',
    source: { label: 'Instagram', href: 'https://www.instagram.com/p/Cw0fFkGxpdV/' },
  },
  {
    id: 'amber',
    figure: 'Amber',
    unit: 'student ambassador, 2025–26',
    title: 'My Amber profile',
    note: 'My signed-in profile on amberstudent.com, under the same email as this site. Signed-in pages have no public link.',
    img: '/evidence/amber-profile.webp', w: 900, h: 655,
    alt: 'Screenshot of my signed-in Amber profile on amberstudent.com: a card reading Amber Student Profile, with the name Partner Admin and the email createwithtanishq@gmail.com.',
  },
];

/*
  The evidence rule: every headline number names where it can be checked. Two have no public page yet;
  they say so instead of pointing somewhere vague.
*/
export const statSources = {
  '200K+': { label: 'Rooter profile, screenshot of 1 Dec 2026', href: '/#proof-zainab' },
  '107': { label: 'CCCU and Students’ Union pages', href: '/project/9#sources' },
  /* The iQOO post confirms the 60K+ applications and the top-10 shortlist; it names no one, so the placement itself stays on request. */
  'Top 10': { label: 'Hunt size: iQOO post, 28 Jul 2023. My place: proof on request', href: 'https://community.iqoo.com/in/thread/25167' },
  '4 yrs': { label: 'Employment record, available on request', href: null },
};

export const experiences = [
  {
    role: 'Founding Engineer, Head of Engineering',
    company: 'Treasure Fox · USA (Remote)',
    period: 'Dec 2024 – Present',
    summary:
      'Heading engineering as a one-person team on a B2B and B2C ecommerce marketplace for mid-century furniture. I own the app, the backend, the money flow, and the servers.',
    contributions: [
      'Designed and built the backend with FastAPI and PostgreSQL, and deployed it to AWS with automated releases and separate staging and production.',
      'Put Redis in front of the busiest pages, with a fallback to PostgreSQL if it goes down.',
      'Moved slow work off the request. Bulk uploads run in the background and can be cancelled or resumed, and seller payouts are released on a schedule that can’t run twice at once.',
      'Made Stripe webhooks safe to repeat. Each event is logged once, failed events can retry, and payouts carry idempotency keys. Covers Connect accounts, payouts, and subscriptions.',
      'Shipped a photo scan that reads furniture with OpenAI and Gemini, then checks the result against verified records using vector search in PostgreSQL (pgvector).',
    ],
    tech: ['FastAPI', 'PostgreSQL', 'Redis', 'AWS', 'Stripe', 'pgvector', 'GitHub Actions', 'Flutter'],
    link: 'https://treasurefox.ai',
  },
  {
    role: 'Mobile Engineer',
    company: 'eBUYgumm Ltd · Birmingham, UK (Remote)',
    period: 'Jun 2023 – May 2024',
    summary:
      'Headed mobile development for a B2B and B2C ecommerce reselling app, and put real state and data architecture under the listing flow.',
    contributions: [
      'Owned end-to-end development of eBUYgumm, a marketplace for shops and for people reselling, redesigned the UX, and streamlined inventory so people could list about 50% faster.',
      'Built a draft listing system inside the app.',
      'Shipped in-app payments with the PayPal SDK for transactions, negotiations, and subscriptions.',
      'Partnered with the UK web and backend teams so the product felt the same across platforms.',
    ],
    tech: ['Flutter', 'PayPal', 'State management'],
    link: 'https://www.ebuygumm.co.uk/shop/Online_market_stall',
  },
  {
    role: 'Mobile Engineer',
    company: 'foriio Inc. · Tokyo, Japan (Remote)',
    period: 'Nov 2022 – May 2023',
    summary:
      'Led the mobile app for a portfolio and project-management platform built for creative professionals.',
    contributions: [
      'Shipped real-time messaging and custom project tracking so creators could share updates and manage deliverables with clients.',
      'Wrote production code aimed at long-term maintainability.',
    ],
    tech: ['Flutter', 'Realtime messaging', 'iOS', 'Android'],
  },
  {
    role: 'Software Engineer',
    company: 'KeepWorks Technologies (DashX) · Bengaluru, India (Remote)',
    period: 'May 2022 – Jul 2022',
    summary:
      'Built and open-sourced a Flutter analytics SDK, and shipped the no-code product around it.',
    contributions: [
      'Open-sourced a Flutter analytics plugin that bridges native SDKs into Flutter apps.',
      'Shipped a no-code analytics product spanning CMS, invoicing, and marketing tools, powered by DashX.',
      'Cut analytics setup from days to minutes.',
    ],
    tech: ['Flutter', 'DashX', 'Analytics'],
    link: 'https://dashx.com/',
  },
  {
    role: 'Mobile Developer',
    company: 'Machine+Love Invoice · Canada (Remote)',
    period: 'Jan 2022 – Feb 2022',
    summary:
      'Built an iOS invoicing app end to end with a UX designer, for traders and independent contractors.',
    contributions: [
      'Powered in-app purchases and subscriptions with RevenueCat.',
      'Shipped offline-first storage and sync with Hive.',
      'Designed the flow for people who are not technical.',
    ],
    tech: ['iOS', 'RevenueCat', 'Hive'],
    link: 'http://machinelove.co',
  },
  {
    role: 'Flutter Developer',
    company: 'uRyde · Germany (Remote)',
    period: 'May 2021 – Sep 2021',
    summary:
      'Built the app that connects people and organizations around shared, sustainable mobility.',
    contributions: [
      'Powered authentication, the database, and ride and user management with Firebase.',
      'Drove state management with BLoC.',
      'Kept the architecture clean and the app fast.',
    ],
    tech: ['Flutter', 'Firebase', 'BLoC'],
    link: 'https://www.uryde.de/',
  },
  {
    role: 'Mobile Developer',
    company: 'Easeyourlife · Mumbai, India (Hybrid)',
    period: 'Nov 2020 – Dec 2021',
    summary:
      'Rebuilt the delivery app for people on the ground, and made task and money tracking something they could trust.',
    contributions: [
      'Refactored the Flutter app with Firebase and Provider, improving performance, stability, and the day-to-day experience.',
      'Raised on-time task delivery by 22% with Firebase Realtime Database, push notifications, and geolocation.',
      'Shipped location tracking, image uploads, and payment-breakdown tracking.',
      'Rebuilt task lifecycle management and financial visibility for delivery agents.',
    ],
    tech: ['Flutter', 'Firebase', 'Provider', 'Geolocation'],
    link: 'https://www.easeyourlife.in/',
  },
  {
    role: 'Mobile Developer',
    company: 'Street Light Software Pvt Ltd · Mumbai, India',
    period: 'Jan 2020 – May 2020',
    summary:
      'Full-time on the core engineering team, migrating a React Native app to Flutter.',
    contributions: [
      'Delivered mobile features as part of the core team.',
      'Migrated the React Native app to Flutter and redesigned the UX.',
    ],
    tech: ['Flutter', 'React Native'],
  },
  {
    role: 'Flutter Developer (Intern)',
    company: 'SuperWise · Mumbai, India',
    period: 'Nov 2019',
    summary:
      'One-month internship on a real-time construction project management product.',
    contributions: [
      'Contributed as a Flutter developer on SuperWise’s construction project management app.',
    ],
    tech: ['Flutter'],
  },
]

export const volunteering = [
  {
    role: 'Former Founding Director',
    org: 'Women Who Code · Mumbai',
    period: 'Jun 2019 – Feb 2023',
    summary: 'Co-founded and directed the Mumbai chapter, running meetups and hackathons for women in tech over three years.',
  },
  {
    role: 'Former Co-organiser & Founding Member',
    org: 'Flutter Mumbai',
    period: 'Nov 2019 – Jul 2022',
    summary: 'Co-founded the Flutter Mumbai community and hosted events for developers to learn and share.',
  },

]

export const contact = {
  email: 'aatikakhan869@gmail.com',
  github: 'https://github.com/aatikakhan',
  linkedin: 'https://linkedin.com/in/aatikakhan',
  twitter: 'https://x.com/_aatikakhan_',
  resume: 'https://docs.google.com/document/d/1bpBcVd-_sbq700t3dAhkYw1jkXmJXMuqYchZFTu2cdw/export?format=pdf',
  call: 'https://cal.com/aatikakhan/30min',
}

export const education = [
  { name: 'Bachelor of Engineering, Computer Engineering', org: 'Rizvi College of Engineering', period: 'Jul 2024 – Present' },
  { name: 'Diploma in Engineering, Computer Engineering', org: 'Mohammed Haji Saboo Siddik Polytechnic', period: 'Jun 2016 – May 2019' },
]

export const products = [
  {
    name: 'Treasure Fox',
    tags: 'marketplace ai payments backend mobile',
    place: 'United States',
    what: 'A marketplace for mid-century furniture. Photograph a piece, find out what it is, then buy, sell and ship it.',
    did: 'Founding engineer. I built the backend, the app, the payments and the servers, and I run them.',
    stack: 'Flutter, FastAPI, PostgreSQL, Redis, Stripe, AWS',
    url: 'https://treasurefox.ai/',
    study: '/work/treasure-fox/',
  },
  {
    name: 'PandaLogs',
    tags: 'ai regulated pharma compliance manufacturing lab dmpk apqr elogbook ebmr',
    place: 'India',
    what: 'A suite that takes pharma factories and labs off paper.',
    did: 'Built the product. A step can’t be skipped and a signature can’t be missed, because the system won’t let the batch move on.',
    stack: 'E-logbooks, e-signatures, offline sync, 21 CFR Part 11',
    url: 'https://pandalogs.com/',
    study: '/work/pandalogs/',
  },
  {
    name: 'eBUYgumm',
    tags: 'marketplace payments mobile',
    place: 'United Kingdom',
    what: 'A reselling marketplace for shops and individuals.',
    did: 'Headed mobile. A redesigned listing flow and draft system helped people list about 50% faster.',
    stack: 'Flutter, PayPal',
    url: 'https://www.ebuygumm.co.uk/shop/Online_market_stall',
  },
  {
    name: 'foriio',
    tags: 'mobile',
    place: 'Japan',
    what: 'Portfolios and project management for creative professionals.',
    did: 'Led the mobile app, including realtime messaging and project tracking with clients.',
    stack: 'Flutter, realtime messaging',
  },
  {
    name: 'uRyde',
    tags: 'mobile',
    place: 'Germany',
    what: 'Shared rides for people and organisations.',
    did: 'Built the app: sign-in, rides and user management.',
    stack: 'Flutter, Firebase, BLoC',
    url: 'https://www.uryde.de/',
  },
  {
    name: 'Machine+Love Invoice',
    tags: 'payments mobile',
    place: 'Canada',
    what: 'iOS invoicing for traders and independent contractors.',
    did: 'Built it end to end with a UX designer. It works offline, syncs later and sells subscriptions in the app.',
    stack: 'iOS, RevenueCat, Hive',
    url: 'http://machinelove.co',
  },
  {
    name: 'Easeyourlife',
    tags: 'mobile',
    place: 'India',
    what: 'A delivery app for people on the ground.',
    did: 'Rebuilt task and payment tracking. On-time task delivery went up 22%.',
    stack: 'Flutter, Firebase, geolocation',
    url: 'https://www.easeyourlife.in/',
  },
  {
    name: 'DashX',
    tags: 'mobile',
    place: 'India',
    what: 'No-code analytics, content and marketing tools.',
    did: 'Built and open-sourced the Flutter analytics plugin, which cut setup from days to minutes.',
    stack: 'Flutter, native SDKs',
    url: 'https://dashx.com/',
  },
  {
    name: 'Anuvad',
    tags: 'ai backend',
    place: 'Own project',
    what: 'AI translation for documents that keeps their formatting.',
    did: 'Built the FastAPI services and deployed them on Google Cloud.',
    stack: 'FastAPI, LLMs, Google Cloud',
  },
  {
    name: 'Guardian AI',
    tags: 'ai mobile',
    place: 'Google Gemini competition',
    what: 'An assistant that spots spam and scams.',
    did: 'Built the mobile app and entered it in the Gemini API Developer Competition.',
    stack: 'Flutter, Firebase, Gemini',
    url: 'https://ai.google.dev/competition/projects/guaridan-ai',
  },
]

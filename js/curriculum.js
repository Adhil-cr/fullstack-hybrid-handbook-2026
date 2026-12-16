/* =========================================================================
   Cadence — Course #1: HTML5 Mastery (Days 1–7 + 4 Projects)
   Plus Upcoming Full-Stack Tracks (Phases 01–07)
   ========================================================================= */

window.HANDBOOK_DATA = (function () {
  'use strict';

  const HTML5_DAYS = [
    {
      id: 'html5-d1',
      dayNum: 1,
      dayLabel: 'Day 1',
      phaseId: 'html5-course',
      title: 'Web & Boilerplate (How the Web Works)',
      handbookRef: 'Handbook Ch. 0–1',
      source: 'NotebookLM',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax',
      deliverable: 'Inspect live sites in DevTools; build index.html boilerplate.',
      theory: [
        'HTML defines structure & semantic meaning for browsers, search engines, and screen readers.',
        'Browser flow: .html -> DOM -> CSS styles DOM -> JS adds interactivity.',
        'Car analogy: HTML = Chassis | CSS = Paint & Interior | JS = Engine & Electronics.',
        'Boilerplate: <!DOCTYPE html>, <html lang="en">, <head> (UTF-8, viewport, <title>), <body>.',
        'Normal elements (<p>Hello</p>) vs Void elements (<br>, <hr>, <img>, <input>, <meta>, <link>); lowercase tags.'
      ],
      exercise: 'Create an html-lab folder with index.html in VS Code. Open Chrome DevTools (Ctrl+Shift+I -> Elements) on a live site, edit a heading locally, and refresh to see the DOM reset.',
      errata: []
    },
    {
      id: 'html5-d2',
      dayNum: 2,
      dayLabel: 'Day 2',
      phaseId: 'html5-course',
      title: 'Core Text, Links & Semantic Formatting',
      handbookRef: 'Handbook Ch. 2',
      source: 'NotebookLM',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a',
      deliverable: 'Mini Wikipedia article + chemical/math equations page.',
      theory: [
        'Headings <h1>-<h6> define document outline (1 <h1> per page, never skip levels for font size).',
        'Prefer semantic <strong> and <em> over <b> and <i>; avoid plain-text <u> and deprecated <big>.',
        'Use <small>, <sub>/<sup> (CO2, x^2), <pre>+<code> for code blocks, <br> for poems/addresses, <hr> for breaks.',
        'External links with target="_blank" MUST include rel="noopener noreferrer"; practice ./ and ../ relative paths.'
      ],
      exercise: '1) Build a chemical & math equations page (C + O2 -> CO2, E = mc^2). 2) Build a mini Wikipedia article using <h1>-<h3>, <strong>, <em>, <hr>, <pre><code>, and 2 images with alt text.',
      errata: [
        'Do NOT put "/" inside opening <a> tags like <a href="..."/>.',
        'Fix superscript example typo: this <sup>is</sup> superscript.',
        'Ignore <big> — it is deprecated in HTML5.'
      ]
    },
    {
      id: 'html5-d3',
      dayNum: 3,
      dayLabel: 'Day 3',
      phaseId: 'html5-course',
      title: 'Images, Figures & Embedded Media',
      handbookRef: 'Handbook Ch. 2 & 4',
      source: 'NotebookLM',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure',
      deliverable: 'Photo showcase with captions + embedded YouTube & local video.',
      theory: [
        '<img> always needs alt (a11y/fallback), width/height (prevents layout shift), and loading="lazy".',
        '<figure> + <figcaption> binds images, diagrams, or charts directly to their captions.',
        '<video controls preload="metadata" poster="..."> and <audio controls> with <source> fallbacks.',
        '<iframe> embeds must include a descriptive title attribute for screen readers.'
      ],
      exercise: 'Build a photo showcase using <figure> + <figcaption>, embed a YouTube video via <iframe> with a clear title, and add a local <video controls preload="metadata"> player.',
      errata: []
    },
    {
      id: 'html5-d4',
      dayNum: 4,
      dayLabel: 'Day 4',
      phaseId: 'html5-course',
      title: 'Semantic Page Layout & Landmarks',
      handbookRef: 'Handbook Ch. 3',
      source: 'NotebookLM',
      url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics',
      deliverable: 'Multi-page semantic skeleton (Home, Projects, Articles, Contact).',
      theory: [
        'Replace "div soup" with landmarks that communicate page structure to crawlers and assistive tech.',
        'Landmarks: <header>, <nav aria-label="...">, <main> (one visible per page), <section>, <article>, <aside>, <footer>.',
        '<div> = block-level layout wrapper for CSS Flexbox/Grid; <span> = inline wrapper for specific words.'
      ],
      exercise: 'Create 4 linked HTML pages (index.html, projects.html, articles.html, contact.html) sharing a consistent <header><nav> and <footer> with zero CSS.',
      errata: []
    },
    {
      id: 'html5-d5',
      dayNum: 5,
      dayLabel: 'Day 5',
      phaseId: 'html5-course',
      title: 'Lists & Accessible Data Tables',
      handbookRef: 'Handbook Ch. 4',
      source: 'NotebookLM',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_table_basics',
      deliverable: 'Cricket match scorecard table + nested syllabus list.',
      theory: [
        '3 list types: Unordered (<ul>+<li>), Ordered (<ol>+<li>), Description Lists (<dl>, <dt>, <dd>).',
        'Use <table> strictly for tabular data—never for page layout.',
        'Accessible table anatomy: <caption>, <thead>, <tbody>, <tfoot>, scope="col" / scope="row", colspan / rowspan.'
      ],
      exercise: 'Build a Cricket Scorecard Table using <caption>, <thead>, <tbody>, <tfoot>, scope, and colspan, plus a nested <ul>/<ol> course syllabus.',
      errata: []
    },
    {
      id: 'html5-d6',
      dayNum: 6,
      dayLabel: 'Day 6',
      phaseId: 'html5-course',
      title: 'Accessible Forms & Zero-JS Interactivity',
      handbookRef: 'Handbook Ch. 4',
      source: 'NotebookLM',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms',
      deliverable: 'Vacation booking & contact form with <details> FAQ.',
      theory: [
        'Pair every input with <label for="..."> matching id; group related controls with <fieldset> and <legend>.',
        'GET (search/filters) vs POST (user data/logins); semantic types (email, url, tel, date) + autocomplete.',
        'Native validation: required, minlength, maxlength, min, max, pattern.',
        'Zero-JS collapsible FAQ using native <details> + <summary>.'
      ],
      exercise: 'Build a Travel Booking Form (<fieldset>, <legend>, <label>, email, date, <select>, <textarea>, native validation) with a <details>/<summary> FAQ below.',
      errata: []
    },
    {
      id: 'html5-d7',
      dayNum: 7,
      dayLabel: 'Day 7',
      phaseId: 'html5-course',
      title: 'Production SEO, Accessibility & W3C Validation',
      handbookRef: 'Handbook Ch. 5',
      source: 'NotebookLM',
      url: 'https://validator.w3.org/',
      deliverable: 'Capstone: Single-Page Semantic HTML CV (roadmap.sh project).',
      theory: [
        'SEO <head> checklist: unique <title> (50-60 chars), meta description (140-160 chars), canonical, Open Graph tags.',
        'Clean URL slugs, single <h1> + nested <h2>/<h3>, alt text, <main> and <article> landmarks.',
        '<a> for navigation vs <button type="button|submit"> for actions—never clickable <div>s.',
        'Keyboard audit (Tab, Shift+Tab, Enter, Space), descriptive link text (no "Click here"), W3C Validator.'
      ],
      exercise: 'Build the Single-Page HTML CV Capstone with education, skills, career history, SEO meta + Open Graph tags, and validate it at validator.w3.org.',
      errata: []
    }
  ];

  const HTML5_PROJECTS = [
    {
      id: 'html5-p1',
      phaseId: 'html5-projects',
      title: 'Single-Page HTML CV (Day 7 Capstone)',
      source: 'roadmap.sh',
      url: 'https://roadmap.sh/projects/single-page-cv',
      deliverable: 'Semantic resume with SEO <meta> tags and Open Graph tags.'
    },
    {
      id: 'html5-p2',
      phaseId: 'html5-projects',
      title: 'Multi-Page Semantic Website',
      source: 'roadmap.sh',
      url: 'https://roadmap.sh/projects/basic-html-website',
      deliverable: '4 linked pages (index, projects, articles, contact) with shared <header><nav> and zero CSS.'
    },
    {
      id: 'html5-p3',
      phaseId: 'html5-projects',
      title: 'Accessible Contact & Booking Form',
      source: 'Practice',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms',
      deliverable: 'Proper <label> pairings, <fieldset> groups, autocomplete, and native browser validation.'
    },
    {
      id: 'html5-p4',
      phaseId: 'html5-projects',
      title: 'Media & Data Showcase',
      source: 'Practice',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table',
      deliverable: 'Photo gallery (<figure>/<figcaption>), embedded video, and accessible multi-column data table.'
    }
  ];

  const PHASES = [
    { id: 'phase-1', badge: 'PHASE 01', title: 'HTML, CSS & JavaScript', milestone: 'Ship Expense Tracker on GitHub Pages' },
    { id: 'phase-2', badge: 'PHASE 02', title: 'React Frontend', milestone: 'Ship Interactive Job/Task Tracker UI' },
    { id: 'phase-3', badge: 'PHASE 03', title: 'Python & Django Core', milestone: 'Ship Role-Based Django Backend + Tests' },
    { id: 'phase-4', badge: 'PHASE 04', title: 'DRF APIs & JWT Integration', milestone: 'Ship Full-Stack React + DRF SaaS App' },
    { id: 'phase-5', badge: 'PHASE 05', title: 'PostgreSQL & Supabase', milestone: 'Migrate to Postgres/Supabase + RLS + Indexes' },
    { id: 'phase-6', badge: 'PHASE 06', title: 'Git, Docker & Deployment', milestone: 'Deploy Dockerized App + CI/CD Live' },
    { id: 'phase-7', badge: 'PARALLEL', title: 'Python DSA & Interviews', milestone: 'NeetCode 75 + 5-Min Architecture Walkthrough' }
  ];

  const TOPICS = [
    // Phase 1
    { id: 'l-1', num: 1, phaseId: 'phase-1', title: 'Semantic HTML5, Forms & Accessibility', source: 'Odin Project', url: 'https://www.theodinproject.com/paths/foundations/courses/foundations#html-foundations' },
    { id: 'l-2', num: 2, phaseId: 'phase-1', title: 'CSS Box Model, Flexbox & Responsive Grid', source: 'Odin Project', url: 'https://www.theodinproject.com/paths/foundations/courses/foundations#css-foundations' },
    { id: 'l-3', num: 3, phaseId: 'phase-1', title: 'Modern JavaScript ES6+ (map, filter, reduce)', source: 'W3Schools', url: 'https://www.w3schools.com/js/' },
    { id: 'l-4', num: 4, phaseId: 'phase-1', title: 'DOM Manipulation & Event Delegation', source: 'Odin Project', url: 'https://www.theodinproject.com/lessons/foundations-dom-manipulation-and-events' },
    { id: 'l-5', num: 5, phaseId: 'phase-1', title: 'Async JS: Promises, async/await & fetch()', source: 'W3Schools', url: 'https://www.w3schools.com/js/js_async.asp' },

    // Phase 2
    { id: 'l-6', num: 6, phaseId: 'phase-2', title: 'React JSX, Components & Props', source: 'Odin Project', url: 'https://www.theodinproject.com/paths/full-stack-javascript/courses/react' },
    { id: 'l-7', num: 7, phaseId: 'phase-2', title: 'useState, Immutability & Controlled Forms', source: 'W3Schools', url: 'https://www.w3schools.com/react/react_usestate.asp' },
    { id: 'l-8', num: 8, phaseId: 'phase-2', title: 'useEffect, API Fetching & AbortController', source: 'Docs', url: 'https://react.dev/learn/synchronizing-with-effects' },
    { id: 'l-9', num: 9, phaseId: 'phase-2', title: 'React Router & Protected Routes', source: 'W3Schools', url: 'https://www.w3schools.com/react/react_router.asp' },
    { id: 'l-10', num: 10, phaseId: 'phase-2', title: 'Custom Hooks & Context State', source: 'Docs', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks' },

    // Phase 3
    { id: 'l-11', num: 11, phaseId: 'phase-3', title: 'Python Essentials (venv, Decorators, Type Hints)', source: 'W3Schools', url: 'https://www.w3schools.com/python/' },
    { id: 'l-12', num: 12, phaseId: 'phase-3', title: 'Django MVT & Request Lifecycle', source: 'W3Schools', url: 'https://www.w3schools.com/django/' },
    { id: 'l-13', num: 13, phaseId: 'phase-3', title: 'Django Models, ForeignKeys & Migrations', source: 'Docs', url: 'https://docs.djangoproject.com/en/stable/topics/db/models/' },
    { id: 'l-14', num: 14, phaseId: 'phase-3', title: 'ORM Optimization (select_related & N+1)', source: 'Docs', url: 'https://docs.djangoproject.com/en/stable/topics/db/optimization/' },
    { id: 'l-15', num: 15, phaseId: 'phase-3', title: 'Django Auth, Middleware & Unit Tests', source: 'Docs', url: 'https://docs.djangoproject.com/en/stable/topics/testing/overview/' },

    // Phase 4
    { id: 'l-16', num: 16, phaseId: 'phase-4', title: 'HTTP Methods, REST & Status Codes', source: 'Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview' },
    { id: 'l-17', num: 17, phaseId: 'phase-4', title: 'DRF Serializers & Field Validation', source: 'Docs', url: 'https://www.django-rest-framework.org/api-guide/serializers/' },
    { id: 'l-18', num: 18, phaseId: 'phase-4', title: 'DRF ViewSets, Routers & Permissions', source: 'Docs', url: 'https://www.django-rest-framework.org/api-guide/viewsets/' },
    { id: 'l-19', num: 19, phaseId: 'phase-4', title: 'JWT Auth (Access + Refresh Tokens)', source: 'Docs', url: 'https://django-rest-framework-simplejwt.readthedocs.io/' },
    { id: 'l-20', num: 20, phaseId: 'phase-4', title: 'CORS, Pagination & Swagger Docs', source: 'Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS' },

    // Phase 5
    { id: 'l-21', num: 21, phaseId: 'phase-5', title: 'Relational DBMS, Keys & ACID Transactions', source: 'W3Schools', url: 'https://www.w3schools.com/sql/' },
    { id: 'l-22', num: 22, phaseId: 'phase-5', title: 'PostgreSQL JOINs, CTEs & Aggregations', source: 'W3Schools', url: 'https://www.w3schools.com/postgresql/' },
    { id: 'l-23', num: 23, phaseId: 'phase-5', title: 'Indexes & EXPLAIN ANALYZE', source: 'Docs', url: 'https://use-the-index-luke.com/' },
    { id: 'l-24', num: 24, phaseId: 'phase-5', title: 'Supabase Postgres, Storage & RLS', source: 'Docs', url: 'https://supabase.com/docs/guides/database/postgres/row-level-security' },
    { id: 'l-25', num: 25, phaseId: 'phase-5', title: 'Redis Caching & NoSQL Mental Models', source: 'Docs', url: 'https://redis.io/docs/' },

    // Phase 6
    { id: 'l-26', num: 26, phaseId: 'phase-6', title: 'Git Branches, PRs & Merge Conflicts', source: 'Odin Project', url: 'https://www.theodinproject.com/paths/foundations/courses/foundations#git-basics' },
    { id: 'l-27', num: 27, phaseId: 'phase-6', title: 'Env Vars, Secrets & Prod Settings', source: 'Docs', url: 'https://docs.djangoproject.com/en/stable/howto/deployment/checklist/' },
    { id: 'l-28', num: 28, phaseId: 'phase-6', title: 'Gunicorn, WhiteNoise & Media Storage', source: 'Docs', url: 'https://whitenoise.readthedocs.io/' },
    { id: 'l-29', num: 29, phaseId: 'phase-6', title: 'Docker & Docker Compose', source: 'Docs', url: 'https://docs.docker.com/get-started/' },
    { id: 'l-30', num: 30, phaseId: 'phase-6', title: 'Deploy (Vercel + Render) & GitHub CI', source: 'Docs', url: 'https://render.com/docs/deploy-django' },

    // Phase 7
    { id: 'l-31', num: 31, phaseId: 'phase-7', title: 'Big-O Complexity & Python Sets/Dicts', source: 'YouTube', url: 'https://neetcode.io/roadmap' },
    { id: 'l-32', num: 32, phaseId: 'phase-7', title: 'Arrays, Hash Maps & Sliding Window', source: 'YouTube', url: 'https://neetcode.io/practice' },
    { id: 'l-33', num: 33, phaseId: 'phase-7', title: 'Two Pointers, Stacks & Queues', source: 'YouTube', url: 'https://neetcode.io/practice' },
    { id: 'l-34', num: 34, phaseId: 'phase-7', title: 'Trees, Graphs & BFS / DFS', source: 'YouTube', url: 'https://visualgo.net/' },
    { id: 'l-35', num: 35, phaseId: 'phase-7', title: 'Dynamic Programming & Project Walkthrough', source: 'YouTube', url: 'https://neetcode.io/roadmap' }
  ];

  return { HTML5_DAYS, HTML5_PROJECTS, PHASES, TOPICS };
})();

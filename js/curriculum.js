/* =========================================================================
   Full-Stack Hybrid Engineering Handbook (2026) — Enriched Curriculum Data
   7 Phases • 35 Step-by-Step Lessons • 35 Micro-Quizzes • 4 Flow Scenarios
   ========================================================================= */

window.HANDBOOK_DATA = (function () {
  'use strict';

  const TOPIC_TAGS = [
    { id: 'all', label: 'All Topics' },
    { id: 'HTML/CSS', label: 'HTML & CSS' },
    { id: 'JS', label: 'JavaScript' },
    { id: 'React', label: 'React' },
    { id: 'Python', label: 'Python' },
    { id: 'Django', label: 'Django' },
    { id: 'DRF & Auth', label: 'DRF & JWT' },
    { id: 'SQL & Supabase', label: 'PostgreSQL & Supabase' },
    { id: 'Docker & CI', label: 'Git, Docker & Deploy' },
    { id: 'DSA', label: 'Python DSA' }
  ];

  const PHASES = [
    {
      id: 'phase-1',
      badge: 'PHASE 01',
      weeks: 'Weeks 1–3',
      title: 'Modern HTML, CSS & JavaScript',
      summary: 'Master browser fundamentals, responsive layouts, DOM events, and async fetch before touching frameworks.',
      milestone: {
        id: 'm-1',
        title: 'Responsive Expense & Habit Tracker',
        desc: 'Vanilla JS + LocalStorage + Mobile-first CSS Grid, deployed live on GitHub Pages.',
        checklist: [
          'Semantic form with accessible labels and native validation',
          'CSS Grid layout verified at 375px mobile and 1280px desktop',
          'Event delegation + LocalStorage persistence + live GitHub Pages URL'
        ]
      }
    },
    {
      id: 'phase-2',
      badge: 'PHASE 02',
      weeks: 'Weeks 4–6',
      title: 'React (Modern Frontend Architecture)',
      summary: 'Build composable UIs with predictable state, safe API fetching, routing, and reusable custom hooks.',
      milestone: {
        id: 'm-2',
        title: 'Interactive Project/Job Tracker Frontend',
        desc: 'React + Vite + Router + Search/Filters + Auth UI states.',
        checklist: [
          'Immutable CRUD state updates (add, toggle, edit, delete)',
          'Debounced search + AbortController API cleanup',
          'Protected routes + clean loading/error/empty UI states'
        ]
      }
    },
    {
      id: 'phase-3',
      badge: 'PHASE 03',
      weeks: 'Weeks 7–9',
      title: 'Python & Django (Backend Core)',
      summary: 'Design relational models, write N+1-free ORM queries, and protect business logic with automated tests.',
      milestone: {
        id: 'm-3',
        title: 'Role-Based Booking/Management Backend',
        desc: 'Django + Custom User + Optimized ORM + Unit Tests.',
        checklist: [
          'Custom AbstractUser configured before initial migration',
          'ForeignKeys with select_related / prefetch_related verified',
          'Automated TestCase suite passing with python manage.py test'
        ]
      }
    },
    {
      id: 'phase-4',
      badge: 'PHASE 04',
      weeks: 'Weeks 10–12',
      title: 'REST APIs & Full-Stack Integration',
      summary: 'Connect React and Django cleanly using DRF serializers, object permissions, JWT auth, CORS, and OpenAPI docs.',
      milestone: {
        id: 'm-4',
        title: 'Full-Stack React + DRF SaaS App',
        desc: 'JWT Login/Signup, Protected CRUD Dashboard, Server Pagination, Swagger Docs.',
        checklist: [
          'DRF ViewSet scoped to request.user with IsOwnerOrReadOnly',
          'SimpleJWT Access + Refresh flow wired to React authFetch',
          'CORS configured + drf-spectacular /api/docs/ verified'
        ]
      }
    },
    {
      id: 'phase-5',
      badge: 'PHASE 05',
      weeks: 'Weeks 13–15',
      title: 'DBMS, PostgreSQL & Supabase / NoSQL',
      summary: 'Level up from ORM basics to ACID locks, SQL CTEs, EXPLAIN ANALYZE indexing, Supabase RLS, and Redis caching.',
      milestone: {
        id: 'm-5',
        title: 'Database Performance & Supabase Upgrade',
        desc: 'Migrate SQLite to PostgreSQL/Supabase, add Indexes, write RLS policies, cache heavy read endpoint.',
        checklist: [
          'Production DATABASE_URL pointing to PostgreSQL/Supabase with SSL',
          'Composite B-Tree index verified via EXPLAIN ANALYZE',
          'Row Level Security enabled + Cache-Aside pattern on stats endpoint'
        ]
      }
    },
    {
      id: 'phase-6',
      badge: 'PHASE 06',
      weeks: 'Weeks 16–18',
      title: 'Git, Linux, Docker & Production Deployment',
      summary: 'Ship reproducible containers, automate CI tests, harden secrets, and monitor live deployments.',
      milestone: {
        id: 'm-6',
        title: 'Production Full-Stack Ship',
        desc: 'Dockerized Django+DRF+Postgres live on Render, React live on Vercel, GitHub Actions CI, Live Monitoring.',
        checklist: [
          'python manage.py check --deploy clean + Gunicorn + WhiteNoise',
          'Dockerfile + docker-compose.yml verified locally',
          'GitHub Actions CI passing + live Vercel/Render URLs tested on phone'
        ]
      }
    },
    {
      id: 'phase-7',
      badge: 'PARALLEL',
      weeks: 'Daily 40m',
      title: 'Python DSA & Interview Readiness',
      summary: 'Build pattern intuition in Python and practice defending your full-stack system design out loud.',
      milestone: {
        id: 'm-7',
        title: 'NeetCode 75 + Architecture Walkthrough',
        desc: 'Solve 75 core pattern problems in Python without peeking + record a 5-min walkthrough of your live full-stack architecture.',
        checklist: [
          'Hash Maps, Sliding Window, Two Pointers, Stacks mastered in Python',
          'Trees/Graphs BFS & DFS + Core DP patterns practiced with Big-O notes',
          '5-minute live architecture walkthrough recorded cleanly'
        ]
      }
    }
  ];

  const LESSONS = [
    // ---------------- PHASE 1 ----------------
    {
      id: 'l-1', num: 1, phaseId: 'phase-1', time: '40 min', level: 'Foundation',
      tags: ['HTML/CSS'],
      title: 'Semantic HTML5, Forms & Accessibility',
      takeaway: 'Semantic tags give keyboard navigation, form submission, and screen-reader landmarks out of the box without extra JavaScript.',
      mentalModel: 'HTML is not visual styling—it is the structural tree (DOM) that browsers, screen readers, and search engines parse. Semantic tags (<main>, <nav>, <form>, <button>) give built-in keyboard navigation and accessibility for free.',
      useCase: 'Building the signup and task-creation forms in your SaaS app so users can submit with Enter, navigate with Tab, and get instant native browser validation before hitting your Django API.',
      steps: [
        'Wrap page regions in landmark elements: <header>, <nav>, <main>, and <footer>.',
        'Always pair every <input> with a <label for="id"> so clicking the label focuses the input.',
        'Use native HTML5 input types (email, password, number) and attributes (required, minlength).',
        'Use <button type="submit"> inside forms and <button type="button"> for non-submit actions.'
      ],
      codeLang: 'html',
      code: `<main>
  <form id="taskForm" aria-labelledby="formHeading">
    <h2 id="formHeading">Create Task</h2>

    <label for="taskTitle">Task Title</label>
    <input id="taskTitle" name="title" type="text" required minlength="3" placeholder="Fix CORS header" />

    <label for="taskPriority">Priority</label>
    <select id="taskPriority" name="priority">
      <option value="low">Low</option>
      <option value="high">High</option>
    </select>

    <button type="submit">Save Task</button>
  </form>
</main>`,
      traps: [
        'Using <div onclick="..."> instead of <button>: breaks keyboard Tab/Enter accessibility.',
        'Forgetting name="..." attributes on inputs: FormData(form) will ignore unnamed fields.'
      ],
      drill: 'Build a standalone signup form with Email, Password (min 8 chars), and Role select. Test tabbing through every field without touching your mouse.',
      quiz: {
        question: 'Why does FormData(form) sometimes return empty values even when inputs are filled?',
        options: [
          'The inputs are missing name="..." attributes',
          'The form uses <button type="submit"> instead of <div>',
          'The inputs have placeholder text',
          'Labels are linked with for="..."'
        ],
        correctIndex: 0,
        explanation: 'FormData keys are read from each control’s name attribute—not its id or placeholder.'
      },
      links: [
        { label: 'MDN HTML Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
        { label: 'web.dev Learn HTML', url: 'https://web.dev/learn/html' }
      ]
    },
    {
      id: 'l-2', num: 2, phaseId: 'phase-1', time: '45 min', level: 'Foundation',
      tags: ['HTML/CSS'],
      title: 'CSS Box Model, Flexbox & Responsive Grid',
      takeaway: 'Use Flexbox for 1D alignment, CSS Grid auto-fit/minmax for fluid card grids, and min-width: 0 on flex items to prevent mobile overflow.',
      mentalModel: 'Every HTML element is a rectangular box (content + padding + border + margin). Use Flexbox for 1-dimensional alignment (navbars, button rows) and CSS Grid for 2-dimensional responsive card layouts.',
      useCase: 'Creating a mobile-first dashboard where cards stack in 1 column on a 375px phone and expand automatically to 3 columns on a desktop monitor without horizontal overflow.',
      steps: [
        'Set box-sizing: border-box globally so padding never expands an element past 100% width.',
        'Use Flexbox (display: flex; justify-content: space-between; align-items: center) for headers.',
        'Use CSS Grid with repeat(auto-fit, minmax(260px, 1fr)) for fluid responsive card grids.',
        'Use clamp() for fluid typography and test at 360px width in DevTools.'
      ],
      codeLang: 'css',
      code: `*, *::before, *::after { box-sizing: border-box; }

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

h1 { font-size: clamp(1.5rem, 3vw, 2.5rem); }`,
      traps: [
        'Hardcoding fixed pixel widths (width: 500px) causes horizontal scrollbars on mobile phones.',
        'Forgetting min-width: 0 on flex children causes long code blocks or URLs to blow out layouts.'
      ],
      drill: 'Create a 4-card stats grid using CSS Grid that automatically shifts from 1 column on mobile to 2 on tablet and 4 on desktop without writing a single @media query.',
      quiz: {
        question: 'A long <pre> code block inside a flex column is pushing your mobile layout wider than 100vw. What CSS property fixes the flex child?',
        options: [
          'min-width: 0 on the flex child',
          'box-sizing: content-box on body',
          'display: inline-block on <pre>',
          'z-index: 10 on the container'
        ],
        correctIndex: 0,
        explanation: 'Flex items default to min-width: auto, refusing to shrink below their widest content unless min-width: 0 is set.'
      },
      links: [
        { label: 'MDN CSS Grid', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout' },
        { label: 'Flexbox Froggy', url: 'https://flexboxfroggy.com/' },
        { label: 'web.dev Learn CSS', url: 'https://web.dev/learn/css' }
      ]
    },
    {
      id: 'l-3', num: 3, phaseId: 'phase-1', time: '45 min', level: 'Core',
      tags: ['JS'],
      title: 'Modern JavaScript ES6+ Data Patterns',
      takeaway: 'Shape API data immutably with map/filter/reduce, destructuring, optional chaining (?.), and nullish coalescing (??).',
      mentalModel: 'Modern frontend engineering is 80% transforming JSON arrays from APIs into UI state. Mastering destructuring, spread (...), optional chaining (?.), and map/filter/reduce makes React feel effortless.',
      useCase: 'Filtering active tasks from a Django REST API response, computing total budget with reduce(), and updating an item immutably without mutating the original array.',
      steps: [
        'Default to const; only use let when reassignment is truly needed.',
        'Use destructuring ({ title, status }) to pull fields cleanly from API objects.',
        'Use .filter() to narrow lists, .map() to transform items, and .reduce() to aggregate totals.',
        'Use optional chaining (user?.profile?.avatar) and nullish coalescing (?? "Guest") to prevent crashes.'
      ],
      codeLang: 'javascript',
      code: `const tasks = [
  { id: 1, title: 'Setup DRF', done: true, hours: 2 },
  { id: 2, title: 'Add JWT Auth', done: false, hours: 3 },
  { id: 3, title: 'Deploy Render', done: false, hours: 1.5 },
];

// Filter pending, format labels, and compute remaining hours
const pendingTitles = tasks
  .filter(({ done }) => !done)
  .map(({ id, title }) => \`#\${id}: \${title}\`);

const remainingHours = tasks
  .filter((t) => !t.done)
  .reduce((sum, t) => sum + (t.hours ?? 0), 0);

console.log({ pendingTitles, remainingHours });`,
      traps: [
        'Mutating arrays in place with .push() or .sort() instead of creating a new copy ([...arr]) breaks React re-renders.',
        'Using || instead of ?? treats 0 or "" as falsy and accidentally overwrites valid zero values.'
      ],
      drill: 'Given an array of 5 expense objects with { category, amount }, write a one-chain pipeline using filter and reduce to calculate total spend for "food".',
      quiz: {
        question: 'If task.hours is 0, what does (task.hours || 5) evaluate to vs (task.hours ?? 5)?',
        options: [
          '5 with ||, and 0 with ??',
          '0 with ||, and 5 with ??',
          '0 for both operators',
          'undefined for both operators'
        ],
        correctIndex: 0,
        explanation: 'Logical OR (||) falls back on any falsy value (including 0 and ""), whereas ?? only falls back on null or undefined.'
      },
      links: [
        { label: 'javascript.info', url: 'https://javascript.info/' },
        { label: 'MDN JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' }
      ]
    },
    {
      id: 'l-4', num: 4, phaseId: 'phase-1', time: '40 min', level: 'Core',
      tags: ['JS'],
      title: 'DOM Manipulation & Event Delegation',
      takeaway: 'Bind one listener on a parent container with e.target.closest() and render untrusted strings via textContent to block XSS.',
      mentalModel: 'Instead of attaching 100 click listeners to 100 list items, attach ONE listener to the parent container and inspect e.target.closest("button"). Always render user text with textContent to block XSS.',
      useCase: 'Handling Delete and Toggle buttons on dynamically added items in your Vanilla JS Expense Tracker without losing event listeners after re-rendering.',
      steps: [
        'Keep a single source-of-truth state array in JS and re-render the list when state changes.',
        'Attach one click listener to the parent <ul> container (Event Delegation).',
        'Use e.target.closest("[data-action]") to identify which button was clicked and read data-id.',
        'Use textContent (never raw innerHTML with user input) to prevent Cross-Site Scripting (XSS).'
      ],
      codeLang: 'javascript',
      code: `const listEl = document.getElementById('taskList');

listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  if (action === 'delete') {
    state.tasks = state.tasks.filter((t) => t.id !== Number(id));
    renderTasks();
  }
});

function createTaskRow(task) {
  const li = document.createElement('li');
  li.textContent = task.title; // Safe against XSS!
  return li;
}`,
      traps: [
        'Inserting untrusted user strings directly into innerHTML allows malicious <script> or onerror payloads.',
        'Attaching listeners before elements exist in the DOM causes silent failures.'
      ],
      drill: 'Build a dynamic todo list with Add and Delete using ONE click listener on the <ul> element and data-id attributes.',
      quiz: {
        question: 'Why should you use e.target.closest("button[data-action]") instead of checking e.target.tagName === "BUTTON"?',
        options: [
          'Clicking an icon or <span> inside the button makes e.target the child element, not the button',
          'closest() automatically prevents form submission',
          'tagName is deprecated in HTML5',
          'closest() escapes HTML against XSS'
        ],
        correctIndex: 0,
        explanation: 'Users often tap an SVG or span nested inside a button; closest() walks up the DOM tree to find the matching button ancestor.'
      },
      links: [
        { label: 'MDN DOM Intro', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model' },
        { label: 'javascript.info Event Delegation', url: 'https://javascript.info/event-delegation' }
      ]
    },
    {
      id: 'l-5', num: 5, phaseId: 'phase-1', time: '50 min', level: 'Core',
      tags: ['JS'],
      title: 'Async JS: Promises, async/await & fetch',
      takeaway: 'fetch() only rejects on network failure—always check if (!res.ok) before parsing JSON and reset loading states in finally.',
      mentalModel: 'JavaScript is single-threaded. Network calls run asynchronously and return Promises. Critically, fetch() does NOT throw an error on HTTP 404 or 500—you must manually check res.ok.',
      useCase: 'Creating a reusable apiFetch() helper that talks to your Django REST API, surfaces validation errors cleanly, and always turns off loading spinners in finally.',
      steps: [
        'Mark your async function with async and wrap await calls in try / catch / finally.',
        'Check if (!res.ok) after await fetch() and throw a descriptive Error with the server message.',
        'Parse JSON with await res.json() only when the response has content (not 204 No Content).',
        'Reset loading indicators inside finally so the UI never gets stuck spinning.'
      ],
      codeLang: 'javascript',
      code: `async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || \`HTTP \${res.status} error\`);
    }
    return res.status === 204 ? null : await res.json();
  } catch (err) {
    console.error('API Failure:', err.message);
    throw err;
  }
}`,
      traps: [
        'Assuming fetch() enters catch() on a 401 or 500 response—it only rejects on network failure unless you check res.ok.',
        'Forgetting await before res.json() leaves you with a pending Promise instead of data.'
      ],
      drill: 'Fetch a public JSON endpoint (e.g. GitHub user API), intentionally pass a nonexistent username to trigger 404, and display a clean error banner in the UI.',
      quiz: {
        question: 'What happens when await fetch("/api/missing") receives an HTTP 404 response?',
        options: [
          'The Promise resolves normally with res.ok === false',
          'fetch() immediately throws into the catch block',
          'res.json() automatically returns null',
          'The browser retries the request 3 times'
        ],
        correctIndex: 0,
        explanation: 'fetch() considers any received HTTP response (even 404 or 500) a fulfilled Promise; you must check !res.ok and throw manually.'
      },
      links: [
        { label: 'MDN Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
        { label: 'javascript.info Async/Await', url: 'https://javascript.info/async-await' }
      ]
    },

    // ---------------- PHASE 2 ----------------
    {
      id: 'l-6', num: 6, phaseId: 'phase-2', time: '40 min', level: 'Core',
      tags: ['React'],
      title: 'JSX, Components & Unidirectional Props',
      takeaway: 'Data flows down via read-only props; user actions flow up via callbacks; list items need stable IDs as keys.',
      mentalModel: 'React UI is a pure function of state and props: UI = f(state, props). Data always flows DOWN from parent to child via props; events flow UP via callback functions.',
      useCase: 'Building reusable TaskCard and StatusBadge components across your React dashboard so styling and behavior stay consistent everywhere.',
      steps: [
        'Break UI into small, single-responsibility PascalCase functional components.',
        'Pass data down via destructured props ({ title, status, onToggle }).',
        'Never mutate props inside a child component—call the parent callback instead.',
        'Always provide a stable unique key (like item.id, never array index) when rendering lists.'
      ],
      codeLang: 'jsx',
      code: `function StatusBadge({ status }) {
  const isDone = status === 'done';
  return (
    <span className={isDone ? 'bg-green-100 text-green-800 px-2 py-0.5 rounded' : 'bg-amber-100 text-amber-800 px-2 py-0.5 rounded'}>
      {isDone ? 'Completed' : 'In Progress'}
    </span>
  );
}

export function TaskCard({ task, onToggle }) {
  return (
    <div className="p-4 border-2 border-black rounded-lg flex justify-between items-center">
      <div>
        <h3 className="font-bold">{task.title}</h3>
        <StatusBadge status={task.status} />
      </div>
      <button onClick={() => onToggle(task.id)}>Toggle</button>
    </div>
  );
}`,
      traps: [
        'Writing onClick={onToggle(task.id)} instead of onClick={() => onToggle(task.id)} invokes the function immediately on render.',
        'Using array index as key causes input bugs when items are deleted or reordered.'
      ],
      drill: 'Create a JobCard component accepting { company, role, status, onDelete } and render 3 jobs from an array.',
      quiz: {
        question: 'What bug occurs if you write <button onClick={onToggle(task.id)}> in JSX?',
        options: [
          'onToggle runs immediately during every render instead of when clicked',
          'React throws a compile error for passing arguments',
          'task.id becomes undefined inside the parent',
          'It only runs on double-click'
        ],
        correctIndex: 0,
        explanation: 'Passing the result of calling onToggle(task.id) invokes it during render; wrap it in an arrow function () => onToggle(task.id).'
      },
      links: [
        { label: 'React Official Learn', url: 'https://react.dev/learn' },
        { label: 'Passing Props to a Component', url: 'https://react.dev/learn/passing-props-to-a-component' }
      ]
    },
    {
      id: 'l-7', num: 7, phaseId: 'phase-2', time: '45 min', level: 'Core',
      tags: ['React'],
      title: 'State, Immutability & Controlled Forms',
      takeaway: 'React detects state changes by reference identity—always return new arrays/objects via spread, map, and filter.',
      mentalModel: 'React compares state references using Object.is(). If you mutate an array or object in place, React thinks nothing changed and skips re-rendering. Always return new arrays/objects.',
      useCase: 'Building a controlled Create Project form with validation and immediately appending the new item to your React list state.',
      steps: [
        'Bind input value={form.title} and onChange to a single state object.',
        'Use functional updates setItems(prev => [...prev, newItem]) when new state depends on previous state.',
        'Update one item immutably with prev.map(item => item.id === id ? { ...item, done: !item.done } : item).',
        'Delete an item immutably with prev.filter(item => item.id !== id).'
      ],
      codeLang: 'jsx',
      code: `import { useState } from 'react';

export function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((prev) => [...prev, { id: Date.now(), title: title.trim(), done: false }]);
    setTitle('');
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task..." />
      <button type="submit">Add</button>
    </form>
  );
}`,
      traps: [
        'Calling tasks.push(newTask); setTasks(tasks) mutates the same array reference—UI will not update.',
        'Reading state immediately after setState() logs the old value because state updates are scheduled for the next render.'
      ],
      drill: 'Add an "Edit Title" inline button to the TaskManager above using immutable .map() updates.',
      quiz: {
        question: 'Why does calling tasks.push(item); setTasks(tasks); fail to re-render the list?',
        options: [
          'tasks still holds the exact same array reference, so Object.is(prev, next) is true',
          'push() returns the new array length instead of the item',
          'useState only supports primitive strings and numbers',
          'push() is asynchronous in React 19'
        ],
        correctIndex: 0,
        explanation: 'React skips re-rendering when the next state reference equals the previous reference; use [...tasks, item] to create a new array.'
      },
      links: [
        { label: 'React Managing State', url: 'https://react.dev/learn/managing-state' },
        { label: 'Updating Arrays in State', url: 'https://react.dev/learn/updating-arrays-in-state' }
      ]
    },
    {
      id: 'l-8', num: 8, phaseId: 'phase-2', time: '50 min', level: 'Intermediate',
      tags: ['React', 'JS'],
      title: 'useEffect, API Fetching & Cleanup (AbortController)',
      takeaway: 'Every fetch inside useEffect needs an AbortController cleanup so stale slow responses cannot overwrite newer state.',
      mentalModel: 'useEffect synchronizes your component with external systems (APIs, timers, WebSockets). Always return a cleanup function using AbortController so stale requests never overwrite newer search results.',
      useCase: 'Fetching filtered tasks from your Django API as the user types in a search box without race conditions or memory leaks.',
      steps: [
        'Declare loading, error, and data states before the effect.',
        'Create const controller = new AbortController() inside useEffect.',
        'Pass { signal: controller.signal } into fetch() and ignore AbortError in catch.',
        'Return () => controller.abort() as the cleanup function.'
      ],
      codeLang: 'jsx',
      code: `import { useEffect, useState } from 'react';

export function useTasks(query) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(\`/api/tasks/?search=\${encodeURIComponent(query)}\`, { signal: controller.signal })
      .then((res) => { if (!res.ok) throw new Error('Failed to load'); return res.json(); })
      .then((json) => setData(json.results || json))
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [query]);

  return { data, loading, error };
}`,
      traps: [
        'Omitting the dependency array [] causes an infinite fetch loop on every render.',
        'Using useEffect to compute derived values (like filtered count) instead of computing them directly during render.'
      ],
      drill: 'Implement a search input wired to useTasks(query) and verify in DevTools Network tab that rapid typing cancels previous pending requests.',
      quiz: {
        question: 'When should you ignore an error inside fetch().catch() when using AbortController?',
        options: [
          'When err.name === "AbortError", because the request was intentionally cancelled',
          'When res.status === 500',
          'Whenever query is an empty string',
          'Never—all errors should replace the UI with an error banner'
        ],
        correctIndex: 0,
        explanation: 'Aborting a stale request rejects its Promise with AbortError; ignoring it prevents flashing false error messages when typing quickly.'
      },
      links: [
        { label: 'Synchronizing with Effects', url: 'https://react.dev/learn/synchronizing-with-effects' },
        { label: 'You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' }
      ]
    },
    {
      id: 'l-9', num: 9, phaseId: 'phase-2', time: '45 min', level: 'Intermediate',
      tags: ['React'],
      title: 'Client-Side Routing & Protected Routes',
      takeaway: 'ProtectedRoute improves UX by redirecting logged-out users, while backend API permissions remain the real security boundary.',
      mentalModel: 'Single Page Applications (SPAs) swap components based on the URL without full page reloads. Protected Routes wrap private pages and redirect unauthenticated users to /login.',
      useCase: 'Securing /dashboard and /projects/:id in your React app so logged-out visitors are redirected to /login while keeping a shared Navbar layout.',
      steps: [
        'Wrap your app in <BrowserRouter> and define nested <Routes> with a shared <Layout /> using <Outlet />.',
        'Create dynamic detail routes like /projects/:id and read the ID with useParams().',
        'Build a <ProtectedRoute> wrapper checking your auth state and returning <Navigate to="/login" replace />.',
        'Use <Link to="..."> instead of <a href="..."> to avoid full browser reloads.'
      ],
      codeLang: 'jsx',
      code: `import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ user }) {
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export function AppRoutes({ user }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute user={user} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}`,
      traps: [
        'Deploying a React Router SPA to Vercel/Render without a rewrite rule to index.html causes 404 errors on page refresh.',
        'Relying ONLY on frontend ProtectedRoute for security—your Django backend MUST still enforce permissions.'
      ],
      drill: 'Set up a 3-route app (/login, /dashboard, /items/:id) with a mock user boolean toggle to test ProtectedRoute redirects.',
      quiz: {
        question: 'Why does refreshing /projects/42 in production return a 404 if your static host has no SPA rewrite rule?',
        options: [
          'The host looks for a physical /projects/42/index.html file instead of serving the root index.html',
          'React Router deletes routes on browser reload',
          'useParams() only works on localhost',
          'BrowserRouter blocks GET requests'
        ],
        correctIndex: 0,
        explanation: 'Static hosts only know about files on disk unless configured to rewrite unknown paths back to index.html so React Router can handle them.'
      },
      links: [
        { label: 'React Router Official Docs', url: 'https://reactrouter.com/' }
      ]
    },
    {
      id: 'l-10', num: 10, phaseId: 'phase-2', time: '45 min', level: 'Intermediate',
      tags: ['React', 'JS'],
      title: 'Custom Hooks, Context & State Architecture',
      takeaway: 'Use Context for low-frequency global state like Auth/Theme, local state for UI inputs, and custom hooks like useDebounce for reusable logic.',
      mentalModel: 'Custom hooks extract reusable stateful logic (like debouncing or auth) out of UI components. Context shares global low-frequency state (current user, theme) without prop drilling.',
      useCase: 'Providing current user & logout() anywhere in your app via useAuth(), and debouncing search input with useDebounce() so you do not hammer your Django API on every keystroke.',
      steps: [
        'Name custom hooks starting with use (e.g., useDebounce, useAuth).',
        'Create AuthContext with createContext(null) and export a clean useAuth() hook.',
        'Keep local UI state (modal open, input text) inside the component that owns it.',
        'Use useDebounce(value, 300) before triggering live API searches.'
      ],
      codeLang: 'jsx',
      code: `import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const logout = () => { localStorage.removeItem('access'); setUser(null); };
  return <AuthContext.Provider value={{ user, setUser, logout }}>{children}</AuthContext.Provider>;
}

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`,
      traps: [
        'Putting rapidly changing state (like every keystroke or scroll position) in a top-level Context re-renders the entire app.',
        'Calling hooks conditionally inside if statements violates the Rules of Hooks.'
      ],
      drill: 'Wire useDebounce(search, 350) into a search box and log the debounced value to confirm it only fires after you stop typing.',
      quiz: {
        question: 'What problem does useDebounce(searchQuery, 350) solve in a live search bar?',
        options: [
          'It waits until typing pauses for 350ms before triggering an API call',
          'It encrypts the search string before sending',
          'It stores search history in Context automatically',
          'It prevents React from re-rendering the input field'
        ],
        correctIndex: 0,
        explanation: 'Debouncing resets the timer on every keystroke so only the final paused query triggers an expensive backend request.'
      },
      links: [
        { label: 'Reusing Logic with Custom Hooks', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks' },
        { label: 'Passing Data Deeply with Context', url: 'https://react.dev/learn/passing-data-deeply-with-context' }
      ]
    },

    // ---------------- PHASE 3 ----------------
    {
      id: 'l-11', num: 11, phaseId: 'phase-3', time: '45 min', level: 'Core',
      tags: ['Python'],
      title: 'Backend Python Essentials (venv, Comprehensions, Decorators, Type Hints)',
      takeaway: 'Isolate dependencies in venv, type-hint function boundaries, and avoid mutable default arguments like def f(items=[]).',
      mentalModel: 'Production Python relies on isolated virtual environments (venv), explicit type hints for readability, comprehensions for clean data shaping, and decorators to wrap cross-cutting logic like auth or timing.',
      useCase: 'Writing clean service-layer functions in Django that process payloads, log execution time, and never pollute your global system Python packages.',
      steps: [
        'Always create a virtual environment: python -m venv .venv and activate it before pip install.',
        'Freeze exact dependencies with pip freeze > requirements.txt.',
        'Add Python type hints (def calc_total(items: list[dict]) -> float:) for clarity and IDE autocomplete.',
        'Write a reusable decorator using @functools.wraps(fn) to preserve function metadata.'
      ],
      codeLang: 'python',
      code: `import time
from functools import wraps
from typing import Callable

def log_duration(fn: Callable) -> Callable:
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        ms = (time.perf_counter() - start) * 1000
        print(f"{fn.__name__} took {ms:.2f}ms")
        return result
    return wrapper

@log_duration
def active_emails(users: list[dict]) -> list[str]:
    return [u["email"].lower() for u in users if u.get("is_active")]`,
      traps: [
        'Installing packages globally without a venv causes version conflicts across projects.',
        'Using mutable default arguments like def add_item(items=[]): shares the same list across every function call!'
      ],
      drill: 'Create a venv, write a decorator @require_admin that checks a user dict, and test it on two functions.',
      quiz: {
        question: 'Why is def append_tag(tag, tags=[]): considered a classic Python bug?',
        options: [
          'The default list [] is created once at function definition and shared across all calls',
          'Python forbids list parameters in functions',
          'tags=[] raises a SyntaxError in Python 3.12',
          'Default arguments become read-only tuples'
        ],
        correctIndex: 0,
        explanation: 'Default argument objects are evaluated once when def executes; use tags: list[str] | None = None and create [] inside the body.'
      },
      links: [
        { label: 'Python 3 Official Docs', url: 'https://docs.python.org/3/' },
        { label: 'Python typing Module', url: 'https://docs.python.org/3/library/typing.html' }
      ]
    },
    {
      id: 'l-12', num: 12, phaseId: 'phase-3', time: '45 min', level: 'Core',
      tags: ['Python', 'Django'],
      title: 'Django MVT Architecture & Request Lifecycle',
      takeaway: 'Every Django request flows Middleware -> URL Resolver -> View -> Model -> Response; keep apps modular and views thin.',
      mentalModel: 'Django follows Model-View-Template (MVT). Every HTTP request passes through Middleware -> URL Resolver (urls.py) -> View (business logic) -> Model (DB) -> HttpResponse/JsonResponse.',
      useCase: 'Structuring a scalable Django backend into focused apps (users, projects, billing) instead of dumping 2,000 lines into one views.py file.',
      steps: [
        'Create a project (django-admin startproject config .) and modular apps (python manage.py startapp tasks).',
        'Register each app in INSTALLED_APPS inside config/settings.py.',
        'Delegate app routes from config/urls.py using include("tasks.urls").',
        'Keep views thin: validate input, call model/service logic, and return a clean response.'
      ],
      codeLang: 'python',
      code: `# config/urls.py
from django.urls import path, include
urlpatterns = [
    path("api/tasks/", include("tasks.urls")),
]

# tasks/urls.py
from django.urls import path
from . import views
urlpatterns = [
    path("health/", views.health_check, name="health-check"),
]

# tasks/views.py
from django.http import JsonResponse
def health_check(request):
    return JsonResponse({"status": "ok", "service": "tasks-api"})`,
      traps: [
        'Forgetting to add your new app to INSTALLED_APPS causes makemigrations to say "No changes detected".',
        'Putting heavy business logic inside templates or serializers instead of models/services.'
      ],
      drill: 'Bootstrap a Django project with a health_check endpoint returning JSON, run runserver, and inspect the response headers with curl -i.',
      quiz: {
        question: 'You created a new model in tasks/models.py, but python manage.py makemigrations prints "No changes detected". What is the first thing to check?',
        options: [
          'Whether "tasks" is registered in INSTALLED_APPS inside settings.py',
          'Whether Gunicorn is installed',
          'Whether CORS_ALLOWED_ORIGINS is empty',
          'Whether SQLite has a password'
        ],
        correctIndex: 0,
        explanation: 'Django only discovers models and migrations inside apps listed in INSTALLED_APPS.'
      },
      links: [
        { label: 'Django Official Documentation', url: 'https://docs.djangoproject.com/en/stable/' }
      ]
    },
    {
      id: 'l-13', num: 13, phaseId: 'phase-3', time: '50 min', level: 'Core',
      tags: ['Django', 'SQL & Supabase'],
      title: 'Django Models, Relationships & Migrations',
      takeaway: 'Configure AUTH_USER_MODEL before your very first migrate, use related_name on ForeignKeys, and review migrations before applying.',
      mentalModel: 'Models are Python classes that map directly to SQL tables. Migrations are version-controlled blueprints of your schema changes—always define a Custom User model BEFORE your first migrate.',
      useCase: 'Designing the core relational schema for a SaaS Project Tracker: Custom User -> owns Projects -> contains Tasks with indexed status and timestamps.',
      steps: [
        'Subclass AbstractUser on day 1 and set AUTH_USER_MODEL = "users.User" in settings.py.',
        'Link tables with ForeignKey(..., on_delete=models.CASCADE, related_name="tasks").',
        'Add db_index=True on columns frequently used in filter() or ORDER BY.',
        'Run makemigrations and inspect the generated migration file before running migrate.'
      ],
      codeLang: 'python',
      code: `from django.conf import settings
from django.db import models

class Project(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="projects")
    name = models.CharField(max_length=120)
    created_at = models.DateTimeField(auto_now_add=True)

class Task(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=200)
    status = models.CharField(max_length=20, default="todo", db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]`,
      traps: [
        'Deleting migration files in production or editing already-applied migrations breaks your database history.',
        'Forgetting related_name forces ugly reverse queries like project.task_set.all().'
      ],
      drill: 'Create Project and Task models, run makemigrations, and run python manage.py sqlmigrate tasks 0001 to read the exact SQL Django generates.',
      quiz: {
        question: 'Why should you set up a Custom User model (AUTH_USER_MODEL) BEFORE your first python manage.py migrate?',
        options: [
          'Changing AUTH_USER_MODEL mid-project breaks existing ForeignKey dependencies in django_migrations',
          'Django Admin refuses to boot without AbstractUser',
          'SQLite does not support standard User tables',
          'Custom Users automatically enable JWT tokens'
        ],
        correctIndex: 0,
        explanation: 'Initial auth/admin migrations record dependencies against the active user model; swapping it later requires painful migration surgery.'
      },
      links: [
        { label: 'Django Models Reference', url: 'https://docs.djangoproject.com/en/stable/topics/db/models/' },
        { label: 'Django Migrations', url: 'https://docs.djangoproject.com/en/stable/topics/migrations/' }
      ]
    },
    {
      id: 'l-14', num: 14, phaseId: 'phase-3', time: '55 min', level: 'Intermediate',
      tags: ['Django', 'SQL & Supabase'],
      title: 'ORM Mastery & Killing N+1 Queries',
      takeaway: 'Use select_related for ForeignKey/OneToOne joins, prefetch_related for ManyToMany/reverse relations, and annotate() for SQL aggregation.',
      mentalModel: 'Django QuerySets are lazy—they hit the DB only when evaluated. Accessing a ForeignKey inside a loop triggers 1 query per row (the N+1 problem). Use select_related (JOIN) and prefetch_related (2nd IN query) to crush it.',
      useCase: 'Loading a dashboard of 100 tasks with their project names and tags in 2 SQL queries (12ms) instead of 101 SQL queries (800ms).',
      steps: [
        'Use select_related("project") for single-valued ForeignKey / OneToOne relationships.',
        'Use prefetch_related("tags") for ManyToMany or reverse ForeignKey relationships.',
        'Use annotate(task_count=Count("tasks")) to compute aggregates inside PostgreSQL, not Python.',
        'Combine complex OR/NOT filters cleanly with Q objects.'
      ],
      codeLang: 'python',
      code: `from django.db.models import Count, Q
from .models import Project, Task

# BAD (N+1): runs 1 query for tasks + N queries for t.project.name!
# tasks = Task.objects.all()

# GOOD: Single SQL JOIN via select_related
tasks = (
    Task.objects
    .select_related("project", "project__owner")
    .filter(Q(status="todo") | Q(status="in_progress"))
)

# Aggregate counts in SQL, not Python loops
projects = Project.objects.annotate(open_tasks=Count("tasks", filter=Q(tasks__status="todo")))`,
      traps: [
        'Calling len(queryset) loads every row into Python memory—use queryset.count() for SQL COUNT(*).',
        'Calling .filter() after prefetch_related() in Python invalidates the cache and triggers new DB queries.'
      ],
      drill: 'In Django shell, use from django.db import connection; print(len(connection.queries)) to compare an unoptimized loop vs select_related.',
      quiz: {
        question: 'Which ORM method eliminates N+1 queries when reading task.project.name across 200 Task rows?',
        options: [
          'Task.objects.select_related("project")',
          'Task.objects.only("title")',
          'len(Task.objects.all())',
          'Task.objects.order_by("project")'
        ],
        correctIndex: 0,
        explanation: 'select_related performs a SQL JOIN on the ForeignKey in the initial query so accessing task.project does not hit the DB again.'
      },
      links: [
        { label: 'Django QuerySet API', url: 'https://docs.djangoproject.com/en/stable/ref/models/querysets/' },
        { label: 'DB Access Optimization', url: 'https://docs.djangoproject.com/en/stable/topics/db/optimization/' }
      ]
    },
    {
      id: 'l-15', num: 15, phaseId: 'phase-3', time: '50 min', level: 'Intermediate',
      tags: ['Django', 'Python'],
      title: 'Django Auth, Middleware & Automated Testing',
      takeaway: 'Middleware wraps requests like an onion; Django TestCase spins up an isolated test DB so you can catch regressions before pushing.',
      mentalModel: 'Middleware wraps every request and response like an onion (logging, auth, security headers). Automated tests verify your models and endpoints in an isolated test DB so refactors never silently break production.',
      useCase: 'Adding request-timing middleware to spot slow endpoints and writing Django TestCase tests that run automatically in GitHub Actions on every push.',
      steps: [
        'Write a middleware class with __init__ and __call__(self, request) and register it in MIDDLEWARE.',
        'Use Django TestCase to test model constraints, permissions, and HTTP status codes.',
        'Use self.client.force_login(user) or APIClient to simulate authenticated requests.',
        'Run python manage.py test before every commit.'
      ],
      codeLang: 'python',
      code: `import time
from django.test import TestCase
from django.urls import reverse

class RequestTimingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.perf_counter()
        response = self.get_response(request)
        response["X-Duration-Ms"] = f"{(time.perf_counter() - start) * 1000:.1f}"
        return response

class HealthEndpointTests(TestCase):
    def test_health_returns_200(self):
        res = self.client.get(reverse("health-check"))
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")`,
      traps: [
        'Testing against your live database instead of Django TestCase (which creates and destroys a fresh test DB automatically).',
        'Ordering custom middleware before SessionMiddleware/AuthenticationMiddleware when you need request.user.'
      ],
      drill: 'Write a TestCase verifying that an unauthenticated user gets 401/302 on a protected route while a logged-in user gets 200.',
      quiz: {
        question: 'If custom middleware needs to read request.user, where must it sit in settings.MIDDLEWARE?',
        options: [
          'After SessionMiddleware and AuthenticationMiddleware',
          'Before SecurityMiddleware at index 0',
          'Inside INSTALLED_APPS instead of MIDDLEWARE',
          'Middleware order does not matter in Django'
        ],
        correctIndex: 0,
        explanation: 'Request middleware executes top-to-bottom; AuthenticationMiddleware attaches request.user only after SessionMiddleware runs.'
      },
      links: [
        { label: 'Django Testing Tools', url: 'https://docs.djangoproject.com/en/stable/topics/testing/overview/' },
        { label: 'Django Middleware', url: 'https://docs.djangoproject.com/en/stable/topics/http/middleware/' }
      ]
    },

    // ---------------- PHASE 4 ----------------
    {
      id: 'l-16', num: 16, phaseId: 'phase-4', time: '40 min', level: 'Core',
      tags: ['DRF & Auth'],
      title: 'HTTP, REST Principles & Status Codes',
      takeaway: 'Use noun-based endpoints and honest HTTP status codes (201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden) so clients handle outcomes predictably.',
      mentalModel: 'REST models your backend as noun-based resources (/api/tasks/, /api/tasks/42/) manipulated via standard HTTP verbs (GET, POST, PATCH, DELETE) and truthful status codes.',
      useCase: 'Designing predictable API contracts so your React frontend knows immediately whether a request succeeded (200/201), had bad input (400), needed login (401), or lacked permission (403).',
      steps: [
        'Use plural nouns for endpoints (/api/projects/, not /api/getAllProjects).',
        'Use GET (read), POST (create -> 201), PATCH (partial update -> 200), DELETE (remove -> 204).',
        'Return 400 for validation errors, 401 for missing/expired auth, 403 for forbidden access, 404 for not found.',
        'Test endpoints directly from the terminal with curl before blaming your React code.'
      ],
      codeLang: 'bash',
      code: `# 1. List tasks (200 OK)
curl -i https://api.example.com/api/tasks/

# 2. Create task (201 Created)
curl -i -X POST https://api.example.com/api/tasks/ \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{"title": "Ship v1", "status": "todo"}'

# 3. Partial update (200 OK)
curl -i -X PATCH https://api.example.com/api/tasks/12/ \\
  -H "Content-Type: application/json" \\
  -d '{"status": "done"}'`,
      traps: [
        'Returning 200 OK with {"error": "Invalid password"} breaks standard HTTP clients and error handlers.',
        'Confusing 401 Unauthorized (not logged in) with 403 Forbidden (logged in, but not allowed).'
      ],
      drill: 'Map out the exact HTTP method, URL, and status codes for 5 operations of a Booking API (list, create, view one, cancel, delete).',
      quiz: {
        question: 'A logged-in user tries to delete another user’s project. Which HTTP status code accurately describes this response?',
        options: [
          '403 Forbidden (or 404 Not Found to avoid leaking existence)',
          '401 Unauthorized',
          '204 No Content',
          '400 Bad Request'
        ],
        correctIndex: 0,
        explanation: '401 means unauthenticated (who are you?); 403 means authenticated, but lacking permission for this resource.'
      },
      links: [
        { label: 'MDN HTTP Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview' },
        { label: 'RESTful API Design', url: 'https://restfulapi.net/' }
      ]
    },
    {
      id: 'l-17', num: 17, phaseId: 'phase-4', time: '50 min', level: 'Core',
      tags: ['DRF & Auth', 'Django'],
      title: 'Django REST Framework (DRF): Serializers & Validation',
      takeaway: 'List explicit fields, guard server-owned columns with read_only_fields, and enforce domain invariants in validate_<field> / validate().',
      mentalModel: 'DRF Serializers are the bouncers at your API door: they convert Django Models to JSON (serialization) and strictly validate incoming JSON before it ever touches your database (deserialization).',
      useCase: 'Validating that a new Product has a positive price and preventing users from tampering with read-only fields like owner or created_at.',
      steps: [
        'Create a ModelSerializer specifying model and explicit fields (never blindly use __all__ in prod).',
        'Mark sensitive/server-controlled fields in read_only_fields.',
        'Add field-level validation with def validate_<field>(self, value):.',
        'Add cross-field validation with def validate(self, attrs):.'
      ],
      codeLang: 'python',
      code: `from rest_framework import serializers
from .models import Task

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ["id", "project", "title", "status", "budget", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_budget(self, value):
        if value < 0:
            raise serializers.ValidationError("Budget cannot be negative.")
        return value

    def validate(self, attrs):
        if attrs.get("status") == "done" and not attrs.get("title"):
            raise serializers.ValidationError("Completed tasks require a title.")
        return attrs`,
      traps: [
        'Using fields = "__all__" can accidentally expose password hashes or internal flags.',
        'Allowing client JSON to set owner_id instead of assigning owner=self.request.user in perform_create().'
      ],
      drill: 'Write a BookingSerializer that rejects end_date <= start_date inside validate(self, attrs).',
      quiz: {
        question: 'Where should you enforce a rule comparing two different fields (e.g. end_date > start_date) in a DRF ModelSerializer?',
        options: [
          'Inside def validate(self, attrs):',
          'Inside def validate_end_date(self, value): alone',
          'Inside urls.py',
          'Only inside React CSS'
        ],
        correctIndex: 0,
        explanation: 'validate_<field> receives only one field’s value; object-level cross-field validation belongs in validate(self, attrs).'
      },
      links: [
        { label: 'DRF Serializers Docs', url: 'https://www.django-rest-framework.org/api-guide/serializers/' }
      ]
    },
    {
      id: 'l-18', num: 18, phaseId: 'phase-4', time: '50 min', level: 'Intermediate',
      tags: ['DRF & Auth', 'Django'],
      title: 'DRF Views, ViewSets, Routers & Permissions',
      takeaway: 'Prevent IDOR leaks by filtering get_queryset() to request.user AND enforcing object permissions on detail endpoints.',
      mentalModel: 'ModelViewSet + DefaultRouter generates all 5 standard CRUD endpoints automatically, while get_queryset() and custom Permission classes guarantee users can only access their own records.',
      useCase: 'Building a multi-tenant Task API where every logged-in user only sees their own tasks and cannot PATCH or DELETE someone else’s task.',
      steps: [
        'Subclass ModelViewSet and attach permission_classes = [IsAuthenticated, IsOwnerOrReadOnly].',
        'Override get_queryset() to filter by request.user and apply select_related().',
        'Override perform_create(self, serializer) to inject owner=self.request.user.',
        'Register the ViewSet with DefaultRouter in urls.py.'
      ],
      codeLang: 'python',
      code: `from rest_framework import permissions, viewsets
from .models import Task
from .serializers import TaskSerializer

class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.project.owner == request.user

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        return Task.objects.select_related("project").filter(project__owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)`,
      traps: [
        'Forgetting to filter get_queryset() by request.user leaks other users’ data in list endpoints (IDOR vulnerability).',
        'Assuming has_object_permission runs on list views—it only runs on detail views (retrieve/update/destroy).'
      ],
      drill: 'Create two users in Django shell and verify User B gets 404/403 when trying to PATCH User A’s task.',
      quiz: {
        question: 'True or False: Implementing has_object_permission() alone protects your GET /api/tasks/ list endpoint from returning other users’ records.',
        options: [
          'False—has_object_permission only runs on detail views; you must also filter get_queryset()',
          'True—DRF calls has_object_permission on every row in list()',
          'True—only when DefaultRouter is used',
          'False—unless DEBUG=False'
        ],
        correctIndex: 0,
        explanation: 'List views do not invoke has_object_permission; always scope get_queryset() to self.request.user to stop IDOR leaks.'
      },
      links: [
        { label: 'DRF ViewSets', url: 'https://www.django-rest-framework.org/api-guide/viewsets/' },
        { label: 'DRF Permissions', url: 'https://www.django-rest-framework.org/api-guide/permissions/' }
      ]
    },
    {
      id: 'l-19', num: 19, phaseId: 'phase-4', time: '55 min', level: 'Intermediate',
      tags: ['DRF & Auth', 'JS'],
      title: 'JWT Authentication (Access + Refresh Tokens)',
      takeaway: 'JWT payloads are signed (tamper-proof), NOT encrypted—keep Access tokens short-lived (15m) and refresh cleanly on 401.',
      mentalModel: 'JSON Web Tokens (JWT) are cryptographically signed stateless tokens. Short-lived Access tokens (15m) authorize API calls; longer-lived Refresh tokens (7d) mint new Access tokens when they expire.',
      useCase: 'Authenticating your decoupled React SPA against your Django REST API using djangorestframework-simplejwt.',
      steps: [
        'Install djangorestframework-simplejwt and set DEFAULT_AUTHENTICATION_CLASSES in settings.py.',
        'Expose /api/token/ (login) and /api/token/refresh/ endpoints in urls.py.',
        'In React, attach Authorization: Bearer <access_token> to protected API requests.',
        'On a 401 response, automatically call /api/token/refresh/ once before logging the user out.'
      ],
      codeLang: 'javascript',
      code: `// React authenticated fetch helper with JWT header
export async function authFetch(url, options = {}) {
  const token = localStorage.getItem('access_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: \`Bearer \${token}\` } : {}),
    ...options.headers,
  };

  const res = await fetch(\`\${import.meta.env.VITE_API_URL}\${url}\`, { ...options, headers });
  if (res.status === 401) {
    // Trigger refresh token flow or redirect to /login
    throw new Error('Session expired. Please log in again.');
  }
  return res.json();
}`,
      traps: [
        'Decoding a JWT on jwt.io and thinking it is encrypted—JWT payloads are Base64 encoded and readable by anyone! Never put secrets inside.',
        'Setting Access token lifetime to 30 days with no revocation strategy.'
      ],
      drill: 'Configure SimpleJWT in Django, obtain a token via curl POST /api/token/, and decode its payload on jwt.io to inspect exp and user_id.',
      quiz: {
        question: 'Can anyone who intercepts a standard JWT read the JSON claims inside its payload?',
        options: [
          'Yes—the payload is Base64Url encoded, signed for integrity, not encrypted',
          'No—it is AES-256 encrypted with Django SECRET_KEY',
          'Only if the algorithm is HS256 instead of RS256',
          'Only on HTTP (never on HTTPS)'
        ],
        correctIndex: 0,
        explanation: 'Standard JWS tokens are Base64Url encoded and signed so tampering fails, but anyone with the token can decode and read the payload.'
      },
      links: [
        { label: 'SimpleJWT Docs', url: 'https://django-rest-framework-simplejwt.readthedocs.io/' },
        { label: 'jwt.io Debugger', url: 'https://jwt.io/' }
      ]
    },
    {
      id: 'l-20', num: 20, phaseId: 'phase-4', time: '45 min', level: 'Intermediate',
      tags: ['DRF & Auth', 'Django'],
      title: 'CORS, Pagination, Filtering & API Docs',
      takeaway: 'Put CorsMiddleware at the top of MIDDLEWARE, omit trailing slashes in CORS_ALLOWED_ORIGINS, and paginate list endpoints.',
      mentalModel: 'Browsers block cross-origin JS requests (e.g., React on :5173 calling Django on :8000) unless the server explicitly sends Access-Control-Allow-Origin headers. Pagination prevents sending 50,000 rows in one JSON payload.',
      useCase: 'Connecting your React app on Vercel to your Django API on Render cleanly, with ?page=2&status=todo filtering and interactive Swagger UI docs.',
      steps: [
        'Install django-cors-headers, place CorsMiddleware at the VERY TOP of MIDDLEWARE, and set CORS_ALLOWED_ORIGINS.',
        'Enable PageNumberPagination globally in REST_FRAMEWORK settings (PAGE_SIZE: 20).',
        'Add django-filter + SearchFilter to ViewSets for ?status=done&search=auth.',
        'Add drf-spectacular to auto-generate OpenAPI/Swagger docs at /api/docs/.'
      ],
      codeLang: 'python',
      code: `# settings.py
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",  # Must be near the top!
    "django.middleware.common.CommonMiddleware",
    # ...
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://your-app.vercel.app",
]

REST_FRAMEWORK = {
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
}`,
      traps: [
        'Putting trailing slashes in CORS_ALLOWED_ORIGINS (e.g. "http://localhost:5173/") causes django-cors-headers to reject the origin.',
        'Using CORS_ALLOW_ALL_ORIGINS = True in production with credentials enabled.'
      ],
      drill: 'Enable drf-spectacular and test creating + filtering paginated tasks directly from the /api/docs/ Swagger UI.',
      quiz: {
        question: 'Which entry in CORS_ALLOWED_ORIGINS will fail Django’s origin validation?',
        options: [
          '"https://myapp.vercel.app/" (contains a trailing slash)',
          '"https://myapp.vercel.app"',
          '"http://localhost:5173"',
          '"http://127.0.0.1:5173"'
        ],
        correctIndex: 0,
        explanation: 'HTTP Origin headers contain scheme + host + optional port with NO path or trailing slash; adding "/" breaks matching.'
      },
      links: [
        { label: 'MDN CORS Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS' },
        { label: 'drf-spectacular Docs', url: 'https://drf-spectacular.readthedocs.io/' }
      ]
    },

    // ---------------- PHASE 5 ----------------
    {
      id: 'l-21', num: 21, phaseId: 'phase-5', time: '50 min', level: 'Core',
      tags: ['SQL & Supabase', 'Django'],
      title: 'Relational DBMS: Normalization, Keys & ACID Transactions',
      takeaway: 'Wrap multi-step writes in transaction.atomic() and use select_for_update() + F() expressions to eliminate race conditions.',
      mentalModel: 'Relational databases prevent data anomalies via Primary/Foreign Keys and Normalization (1NF–3NF). ACID transactions guarantee that multi-step writes (like deducting wallet balance + creating a booking) either ALL succeed or ALL roll back.',
      useCase: 'Preventing double-booking of the last concert seat when two users click "Book Now" at the exact same millisecond.',
      steps: [
        'Normalize tables so each entity lives in one place and references others via Foreign Keys.',
        'Wrap multi-table writes in with transaction.atomic():.',
        'Use select_for_update() to lock the row during concurrent balance/inventory updates.',
        'Use F("seats") - 1 to perform atomic math directly inside PostgreSQL.'
      ],
      codeLang: 'python',
      code: `from django.db import transaction
from django.db.models import F
from .models import Event, Booking

def book_seat(user, event_id: int):
    with transaction.atomic():
        # Row-level lock prevents race conditions
        event = Event.objects.select_for_update().get(id=event_id)
        if event.seats_left < 1:
            raise ValueError("Sold out!")

        Event.objects.filter(id=event_id).update(seats_left=F("seats_left") - 1)
        return Booking.objects.create(user=user, event=event)`,
      traps: [
        'Reading event.seats_left in Python, subtracting 1, and calling save() without select_for_update() causes race conditions under load.',
        'Catching exceptions inside transaction.atomic() without letting them propagate prevents rollback.'
      ],
      drill: 'Write an atomic wallet transfer function between two Account rows that rolls back if the sender has insufficient funds.',
      quiz: {
        question: 'Why does event.seats_left -= 1; event.save() fail under heavy concurrency without select_for_update()?',
        options: [
          'Two requests can read the same stale seats_left value simultaneously and overwrite each other (lost update)',
          'Django ORM cannot subtract integers',
          'PostgreSQL does not support save()',
          'It triggers a CORS preflight error'
        ],
        correctIndex: 0,
        explanation: 'Without a row lock (select_for_update) inside transaction.atomic(), concurrent requests read stale values and cause overselling.'
      },
      links: [
        { label: 'PostgreSQL Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
        { label: 'Django DB Transactions', url: 'https://docs.djangoproject.com/en/stable/topics/db/transactions/' }
      ]
    },
    {
      id: 'l-22', num: 22, phaseId: 'phase-5', time: '50 min', level: 'Core',
      tags: ['SQL & Supabase'],
      title: 'PostgreSQL SQL Mastery: JOINs, CTEs & Aggregations',
      takeaway: 'Put right-table conditions inside LEFT JOIN ... ON (not WHERE) to preserve unmatched zero-count rows.',
      mentalModel: 'Even when using Django ORM, engineers must read and write raw SQL. JOINs combine tables, GROUP BY + HAVING aggregate metrics, and CTEs (WITH clauses) make complex analytics readable.',
      useCase: 'Generating a monthly revenue & completed-tasks report per user directly in PostgreSQL without pulling 100,000 rows into Python.',
      steps: [
        'Use INNER JOIN when both sides must match; LEFT JOIN to keep rows even with zero matches.',
        'Use COALESCE(SUM(amount), 0) to turn NULL sums into 0.',
        'Filter raw rows with WHERE before grouping; filter aggregated results with HAVING.',
        'Break multi-step queries into readable WITH cte_name AS (...) blocks.'
      ],
      codeLang: 'sql',
      code: `WITH user_spend AS (
  SELECT
    u.id AS user_id,
    u.email,
    COUNT(o.id) AS total_orders,
    COALESCE(SUM(o.amount), 0) AS total_spent
  FROM users_user u
  LEFT JOIN orders_order o ON o.user_id = u.id AND o.status = 'paid'
  GROUP BY u.id, u.email
)
SELECT *
FROM user_spend
WHERE total_spent > 100
ORDER BY total_spent DESC
LIMIT 10;`,
      traps: [
        'Putting a filter on the right-hand table of a LEFT JOIN inside WHERE turns it into an INNER JOIN—put it in the ON clause.',
        'Using SELECT * in production queries wastes bandwidth and breaks if columns change.'
      ],
      drill: 'Complete SQLBolt lessons 6–12 (JOINs & Aggregations) and write a LEFT JOIN finding all users who have 0 tasks.',
      quiz: {
        question: 'In a LEFT JOIN from users to orders, what happens if you put "WHERE o.status = \'paid\'" instead of placing it in the ON clause?',
        options: [
          'Users with zero orders (NULL o.status) are filtered out, turning it into an INNER JOIN',
          'PostgreSQL throws a syntax error',
          'COALESCE stops working on SUM()',
          'All orders are duplicated'
        ],
        correctIndex: 0,
        explanation: 'WHERE runs after the join and rejects rows where o.status IS NULL; put right-side filters in the ON condition to keep unmatched left rows.'
      },
      links: [
        { label: 'PostgreSQL Official Docs', url: 'https://www.postgresql.org/docs/current/' },
        { label: 'SQLBolt Interactive SQL', url: 'https://sqlbolt.com/' }
      ]
    },
    {
      id: 'l-23', num: 23, phaseId: 'phase-5', time: '45 min', level: 'Intermediate',
      tags: ['SQL & Supabase'],
      title: 'Indexes & Query Performance (EXPLAIN ANALYZE)',
      takeaway: 'Measure slow queries with EXPLAIN ANALYZE, add composite B-Tree indexes matching filter order, and avoid wrapping indexed columns in functions.',
      mentalModel: 'Without an index, Postgres performs a Sequential Scan (reading every single row). A B-Tree index acts like a book index, turning O(N) table scans into O(log N) Index Scans.',
      useCase: 'Diagnosing why GET /api/tasks/?status=todo takes 1.2 seconds on 500k rows and dropping it to 4ms with a composite index.',
      steps: [
        'Run EXPLAIN ANALYZE <your query> in psql or Supabase SQL Editor.',
        'Look for "Seq Scan" and high "Execution Time" on large tables.',
        'Create a composite index matching your WHERE clause order: (user_id, status).',
        'Re-run EXPLAIN ANALYZE to confirm PostgreSQL switches to "Index Scan".'
      ],
      codeLang: 'sql',
      code: `-- 1. Inspect query plan before indexing
EXPLAIN ANALYZE
SELECT id, title FROM tasks_task
WHERE user_id = 42 AND status = 'todo';

-- 2. Add composite B-Tree index
CREATE INDEX idx_tasks_user_status
ON tasks_task (user_id, status);

-- 3. Re-run EXPLAIN ANALYZE -> now uses Index Scan!`,
      traps: [
        'Indexing every single column slows down INSERT/UPDATE operations and bloats disk storage.',
        'Wrapping an indexed column in a function like WHERE LOWER(email) = ... bypasses a standard B-Tree index.'
      ],
      drill: 'Add Meta.indexes = [models.Index(fields=["project", "status"])] to your Django Task model and inspect the generated SQL migration.',
      quiz: {
        question: 'Why does "WHERE LOWER(email) = \'a@b.com\'" often fall back to a slow Seq Scan even if email has a standard B-Tree index?',
        options: [
          'The index stores raw email values, not LOWER(email) results',
          'B-Tree indexes only work on integer columns',
          'PostgreSQL disables indexes inside WHERE clauses',
          'LOWER() requires a Redis cache'
        ],
        correctIndex: 0,
        explanation: 'Functions applied to an indexed column prevent using a plain B-Tree index unless you create an expression index on LOWER(email).'
      },
      links: [
        { label: 'Use The Index, Luke!', url: 'https://use-the-index-luke.com/' },
        { label: 'PostgreSQL Indexes', url: 'https://www.postgresql.org/docs/current/indexes.html' }
      ]
    },
    {
      id: 'l-24', num: 24, phaseId: 'phase-5', time: '50 min', level: 'Intermediate',
      tags: ['SQL & Supabase'],
      title: 'Supabase: Managed Postgres, Auth, Storage & RLS',
      takeaway: 'Supabase is full PostgreSQL—always enable Row Level Security (RLS) on public tables and never expose your service_role key to browsers.',
      mentalModel: 'CRITICAL FACT: Supabase is NOT NoSQL—it is full managed PostgreSQL with instant REST APIs, Auth, Storage, and Row Level Security (RLS). RLS enforces security policies directly inside Postgres.',
      useCase: 'Using Supabase as your managed PostgreSQL host for Django OR querying Supabase directly from React safely using RLS policies so users only see their own rows.',
      steps: [
        'Create a Supabase project and copy the Postgres connection string (DATABASE_URL) for Django.',
        'Enable Row Level Security (ALTER TABLE ... ENABLE ROW LEVEL SECURITY) on every public table.',
        'Write explicit SELECT/INSERT/UPDATE policies comparing auth.uid() = user_id.',
        'Use Supabase Storage buckets for user avatars/files instead of storing files on ephemeral servers.'
      ],
      codeLang: 'sql',
      code: `-- Enable Row Level Security on notes table
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Policy: authenticated users can only read their own rows
CREATE POLICY "Users see own rows"
ON public.notes
FOR SELECT
USING (auth.uid() = user_id);

-- Policy: users can only insert rows for themselves
CREATE POLICY "Users insert own rows"
ON public.notes
FOR INSERT
WITH CHECK (auth.uid() = user_id);`,
      traps: [
        'Leaving RLS disabled on a Supabase table exposes the entire table to anyone with your public anon key!',
        'Exposing your Supabase service_role key in React frontend code bypasses all RLS security.'
      ],
      drill: 'Create a free Supabase project, create a notes table, enable RLS with the policy above, and verify an unauthenticated query returns 0 rows.',
      quiz: {
        question: 'Which Supabase key must NEVER be placed inside frontend React or GitHub Pages JavaScript?',
        options: [
          'The service_role key, because it bypasses all Row Level Security policies',
          'The public anon key',
          'The project URL',
          'The OAuth redirect URI'
        ],
        correctIndex: 0,
        explanation: 'The anon key is designed for browsers alongside strict RLS; service_role grants full admin bypass and belongs only on trusted servers.'
      },
      links: [
        { label: 'Supabase Official Docs', url: 'https://supabase.com/docs' },
        { label: 'Supabase Row Level Security', url: 'https://supabase.com/docs/guides/database/postgres/row-level-security' }
      ]
    },
    {
      id: 'l-25', num: 25, phaseId: 'phase-5', time: '45 min', level: 'Intermediate',
      tags: ['SQL & Supabase', 'Django'],
      title: 'NoSQL Mental Models: MongoDB vs Redis Caching',
      takeaway: 'Default to PostgreSQL for relational business data; use Redis Cache-Aside with explicit TTLs and invalidation for hot read paths.',
      mentalModel: 'True NoSQL solves specific problems: MongoDB stores flexible nested JSON documents; Redis is an ultra-fast in-memory Key-Value store used for caching, rate limiting, and background queues.',
      useCase: 'Caching an expensive PostgreSQL analytics endpoint in Redis for 5 minutes so 1,000 concurrent dashboard loads hit RAM (1ms) instead of Postgres.',
      steps: [
        'Use PostgreSQL by default for structured, relational business data.',
        'Use Redis for ephemeral, high-read data: API response caching, sessions, and rate limits.',
        'Implement the Cache-Aside pattern: check cache.get(key) -> on miss, query DB -> cache.set(key, data, timeout=300).',
        'Always set a TTL (expiration) and invalidate keys when underlying data changes.'
      ],
      codeLang: 'python',
      code: `from django.core.cache import cache
from .models import Project

def get_dashboard_stats(user_id: int) -> dict:
    cache_key = f"dashboard_stats:user:{user_id}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    # Expensive DB aggregation runs only on cache miss
    stats = {
        "project_count": Project.objects.filter(owner_id=user_id).count(),
    }
    cache.set(cache_key, stats, timeout=300)  # 5-minute TTL
    return stats`,
      traps: [
        'Forgetting to invalidate or expire cached data causes users to see stale balances or deleted items.',
        'Choosing MongoDB for heavily relational data (invoices, permissions) leads to painful manual joins in application code.'
      ],
      drill: 'Add cache.get/cache.set to a Django view using LocMemCache locally, and log "CACHE HIT" vs "CACHE MISS" on repeated requests.',
      quiz: {
        question: 'In the Cache-Aside pattern, what should happen right after a user creates or deletes a Project?',
        options: [
          'Delete/invalidate the user’s cached stats key (or wait for a short intentional TTL)',
          'Disable Redis permanently',
          'Store the SQL password inside the cache key',
          'Restart PostgreSQL'
        ],
        correctIndex: 0,
        explanation: 'Invalidating cache_key on write prevents users from seeing stale project counts until the 5-minute TTL expires.'
      },
      links: [
        { label: 'Redis Official Docs', url: 'https://redis.io/docs/' },
        { label: 'MongoDB Docs', url: 'https://www.mongodb.com/docs/' }
      ]
    },

    // ---------------- PHASE 6 ----------------
    {
      id: 'l-26', num: 26, phaseId: 'phase-6', time: '40 min', level: 'Core',
      tags: ['Docker & CI'],
      title: 'Git & GitHub Engineering Workflow',
      takeaway: 'Add .gitignore before your first commit, isolate features on short-lived branches, and never commit .env secrets.',
      mentalModel: 'Git is a directed graph of snapshots. Never push untested code straight to main—use short-lived feature branches, Pull Requests, and clean .gitignore files to keep secrets and venvs out of Git.',
      useCase: 'Working on a new JWT auth feature in an isolated branch, pulling the latest main updates cleanly, and resolving a merge conflict without losing work.',
      steps: [
        'Add .env, .venv/, __pycache__/, and node_modules/ to .gitignore before your first commit.',
        'Branch off main: git checkout -b feat/jwt-auth.',
        'Stage intentionally (git status, git diff) and write clear commit messages.',
        'Push branch, open a Pull Request on GitHub, review your own diff, and merge.'
      ],
      codeLang: 'bash',
      code: `# Start a clean feature branch from latest main
git checkout main
git pull origin main
git checkout -b feat/task-filtering

# Work, inspect diff, commit cleanly
git status
git add tasks/views.py tasks/tests.py
git commit -m "feat(tasks): add status filtering and unit tests"

# Push branch and open a Pull Request
git push -u origin feat/task-filtering`,
      traps: [
        'Committing .env with API keys or DB passwords—even if you delete it later, it stays in Git history forever (you must rotate the secret!).',
        'Running git add . blindly and committing node_modules or SQLite db.sqlite3.'
      ],
      drill: 'Create a branch, edit a README line on both main and the branch to trigger a real merge conflict, and resolve it cleanly.',
      quiz: {
        question: 'You accidentally committed and pushed your .env file with a database password, then deleted .env in a second commit. Is the secret safe?',
        options: [
          'No—it remains in Git commit history; you must rotate the password immediately',
          'Yes—the second commit overwrites Git history completely',
          'Yes—GitHub automatically encrypts files named .env',
          'Only if you rename the repository'
        ],
        correctIndex: 0,
        explanation: 'Every commit snapshot stays reachable in Git history unless rewritten—and once pushed, always treat leaked secrets as compromised and rotate them.'
      },
      links: [
        { label: 'Git Official Docs', url: 'https://git-scm.com/doc' },
        { label: 'Learn Git Branching', url: 'https://learngitbranching.js.org/' }
      ]
    },
    {
      id: 'l-27', num: 27, phaseId: 'phase-6', time: '45 min', level: 'Core',
      tags: ['Docker & CI', 'Django'],
      title: 'Environment Variables, Secrets & Django Prod Settings',
      takeaway: 'Keep code identical across environments; inject DEBUG, SECRET_KEY, ALLOWED_HOSTS, and DATABASE_URL via environment variables.',
      mentalModel: 'The 12-Factor App rule: code stays identical across local and production; ONLY environment variables change (DEBUG, SECRET_KEY, DATABASE_URL, ALLOWED_HOSTS).',
      useCase: 'Hardening Django settings.py so your app runs with SQLite locally and switches seamlessly to Supabase PostgreSQL + HTTPS security headers on Render.',
      steps: [
        'Read secrets from os.environ (or django-environ) with safe local defaults only for dev.',
        'Set DEBUG = os.environ.get("DEBUG", "False") == "True".',
        'Configure ALLOWED_HOSTS and CSRF_TRUSTED_ORIGINS from environment variables.',
        'Parse DATABASE_URL with dj-database-url so Postgres connects automatically in prod.'
      ],
      codeLang: 'python',
      code: `# config/settings.py (Production-ready pattern)
import os
import dj_database_url

SECRET_KEY = os.environ["SECRET_KEY"]
DEBUG = os.environ.get("DEBUG", "False") == "True"
ALLOWED_HOSTS = os.environ.get("ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
CSRF_TRUSTED_ORIGINS = os.environ.get("CSRF_TRUSTED_ORIGINS", "http://localhost:5173").split(",")

DATABASES = {
    "default": dj_database_url.config(
        default="sqlite:///db.sqlite3",
        conn_max_age=600,
        ssl_require=not DEBUG,
    )
}`,
      traps: [
        'Leaving DEBUG = True in production exposes your entire settings.py and stack traces to any visitor who hits a 404.',
        'Forgetting CSRF_TRUSTED_ORIGINS with https:// prefix breaks Django Admin login in production.'
      ],
      drill: 'Run python manage.py check --deploy on your Django project and fix every security warning it reports.',
      quiz: {
        question: 'Why does leaving DEBUG = True in production create a severe security risk?',
        options: [
          'Detailed error pages leak settings, installed packages, local variables, and URL routes to any user',
          'Django disables PostgreSQL indexes when DEBUG is True',
          'JWT tokens stop expiring when DEBUG is True',
          'Gunicorn refuses to start on port 8000'
        ],
        correctIndex: 0,
        explanation: 'Django’s debug error screen prints tracebacks, environment settings, and URL patterns—always run with DEBUG=False in production.'
      },
      links: [
        { label: 'Django Deployment Checklist', url: 'https://docs.djangoproject.com/en/stable/howto/deployment/checklist/' },
        { label: 'The Twelve-Factor App', url: 'https://12factor.net/' }
      ]
    },
    {
      id: 'l-28', num: 28, phaseId: 'phase-6', time: '40 min', level: 'Intermediate',
      tags: ['Docker & CI', 'Django'],
      title: 'Gunicorn, WhiteNoise & Static vs Media Files',
      takeaway: 'Serve Django with Gunicorn workers, bundle static CSS/JS via WhiteNoise + collectstatic, and store user uploads in object storage.',
      mentalModel: 'Django’s runserver is single-threaded and insecure for production. Gunicorn runs multiple production worker processes; WhiteNoise serves compressed static assets (CSS/JS), while user-uploaded Media files belong in S3/Cloudinary.',
      useCase: 'Serving your Django Admin CSS cleanly without broken styles on Render and ensuring user avatar uploads do not disappear when the container restarts.',
      steps: [
        'Install gunicorn and whitenoise and add them to requirements.txt.',
        'Add WhiteNoiseMiddleware right after SecurityMiddleware in settings.py.',
        'Set STATIC_ROOT = BASE_DIR / "staticfiles" and run python manage.py collectstatic --noinput during build.',
        'Start the app in production with gunicorn config.wsgi:application.'
      ],
      codeLang: 'python',
      code: `# settings.py
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",  # Serves static files in prod
    # ...
]

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

# Production start command (Procfile / Render Start Command):
# gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 3`,
      traps: [
        'Storing user-uploaded images on Render’s local disk—free/standard containers have ephemeral filesystems that wipe on every deploy!',
        'Forgetting collectstatic leaves Django Admin with unstyled plain HTML.'
      ],
      drill: 'Install gunicorn + whitenoise locally, run collectstatic, and boot your Django app with gunicorn config.wsgi:application.',
      quiz: {
        question: 'Why do user-uploaded profile images disappear after redeploying on platforms like Render?',
        options: [
          'Container filesystems are ephemeral and reset on each deploy—media files need S3, R2, or Supabase Storage',
          'WhiteNoise deletes all uploaded files every 5 minutes',
          'Gunicorn does not support multipart forms',
          'Django automatically deletes Media files when DEBUG=False'
        ],
        correctIndex: 0,
        explanation: 'Only versioned static assets belong in the container build; user-uploaded media must live in persistent object storage.'
      },
      links: [
        { label: 'Gunicorn Docs', url: 'https://docs.gunicorn.org/' },
        { label: 'WhiteNoise Docs', url: 'https://whitenoise.readthedocs.io/' }
      ]
    },
    {
      id: 'l-29', num: 29, phaseId: 'phase-6', time: '55 min', level: 'Intermediate',
      tags: ['Docker & CI'],
      title: 'Docker & Docker Compose for Django + PostgreSQL',
      takeaway: 'Copy requirements.txt before source code to preserve Docker build cache, and attach a named volume to Postgres.',
      mentalModel: 'Docker packages your exact Python version, OS libraries, and code into a portable image so "it works on my machine" dies forever. Docker Compose spins up Django + PostgreSQL together with one command.',
      useCase: 'Running your exact production stack (Django + Gunicorn + Postgres 16) locally with docker compose up --build.',
      steps: [
        'Create a .dockerignore excluding .venv, .git, __pycache__, and .env.',
        'Write a lean Dockerfile starting from python:3.12-slim and copy requirements.txt BEFORE code for layer caching.',
        'Define web and db services in docker-compose.yml with a named volume for Postgres persistence.',
        'Verify with docker compose up --build and run migrations inside the container.'
      ],
      codeLang: 'dockerfile',
      code: `# Dockerfile
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]

# docker-compose.yml (services snippet)
# services:
#   db:
#     image: postgres:16-alpine
#     environment: { POSTGRES_DB: app, POSTGRES_USER: app, POSTGRES_PASSWORD: secret }
#     volumes: [pgdata:/var/lib/postgresql/data]
#   web:
#     build: .
#     ports: ["8000:8000"]
#     depends_on: [db]`,
      traps: [
        'Copying the entire repo before pip install busts Docker’s layer cache and forces a slow reinstall on every tiny code edit.',
        'Running Postgres in Docker without a named volume deletes your database whenever the container is removed.'
      ],
      drill: 'Containerize your Django API with the Dockerfile above and confirm localhost:8000/api/tasks/health/ returns 200.',
      quiz: {
        question: 'Why does a Dockerfile copy requirements.txt and run pip install BEFORE "COPY . ."?',
        options: [
          'So Docker caches the pip install layer and skips reinstalling packages when only app code changes',
          'Because Docker cannot copy Python files before txt files',
          'To automatically generate requirements.txt',
          'So Gunicorn runs inside the build phase'
        ],
        correctIndex: 0,
        explanation: 'Docker invalidates downstream layer caches as soon as a copied file changes; keeping dependency install ahead of source code speeds up rebuilds.'
      },
      links: [
        { label: 'Docker Get Started', url: 'https://docs.docker.com/get-started/' }
      ]
    },
    {
      id: 'l-30', num: 30, phaseId: 'phase-6', time: '55 min', level: 'Intermediate',
      tags: ['Docker & CI', 'Django'],
      title: 'Live Deployment (Vercel + Render), CI/CD & Production Logs',
      takeaway: 'Automate tests in GitHub Actions on every push and diagnose production 500s systematically via server logs + Network tab.',
      mentalModel: 'Continuous Integration (GitHub Actions) runs your test suite automatically on every push so broken code never reaches production. Production debugging is reading server logs + browser Network tabs systematically.',
      useCase: 'Deploying React to Vercel, Django+DRF to Render (connected to Supabase Postgres), and running automated Django tests via GitHub Actions on every PR.',
      steps: [
        'Add .github/workflows/ci.yml to install dependencies and run python manage.py test on every push.',
        'Deploy Django on Render: set Build Command (pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate) and Start Command (gunicorn).',
        'Deploy React on Vercel and set VITE_API_URL to your live Render HTTPS URL.',
        'Add your Vercel URL to Django CORS_ALLOWED_ORIGINS and test end-to-end on your phone.'
      ],
      codeLang: 'yaml',
      code: `# .github/workflows/ci.yml
name: Django CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: python manage.py test
        env:
          SECRET_KEY: "ci-test-secret"
          DEBUG: "True"`,
      traps: [
        'Forgetting to set environment variables in Render/Vercel dashboards causes immediate 500 crashes on boot.',
        'Debugging a 500 error by guessing instead of opening Render Logs and reading the exact Python traceback.'
      ],
      drill: 'Push the ci.yml workflow to your GitHub repo and verify the green checkmark appears on the Actions tab.',
      quiz: {
        question: 'Your deployed React app on Vercel gets a 500 Internal Server Error from Render. What is the fastest first debugging step?',
        options: [
          'Open Render server logs to read the exact Python exception traceback',
          'Reinstall node_modules on your laptop',
          'Switch from PostgreSQL to SQLite in production',
          'Delete your GitHub Actions workflow'
        ],
        correctIndex: 0,
        explanation: '500 errors originate on the server; production logs immediately show the missing env var, migration, or traceback.'
      },
      links: [
        { label: 'Render Deploy Django', url: 'https://render.com/docs/deploy-django' },
        { label: 'Vercel Docs', url: 'https://vercel.com/docs' }
      ]
    },

    // ---------------- PHASE 7 (PARALLEL DSA) ----------------
    {
      id: 'l-31', num: 31, phaseId: 'phase-7', time: '40 min', level: 'Core',
      tags: ['DSA', 'Python'],
      title: 'Big-O Complexity & Python Internals',
      takeaway: 'Use set/dict for O(1) membership checks and collections.deque.popleft() for O(1) queue pops instead of O(N) list.pop(0).',
      mentalModel: 'Big-O measures how runtime and memory scale as input N grows. In Python, list membership (x in my_list) is O(N) linear scan, while set/dict lookup (x in my_set) is O(1) constant time via hash tables.',
      useCase: 'Avoiding accidental O(N²) loops when matching 50,000 database records in Python or solving interview problems within strict time limits.',
      steps: [
        'Learn the hierarchy: O(1) < O(log N) < O(N) < O(N log N) < O(N²).',
        'Know Python built-in costs: list.append O(1), list.pop(0) O(N), collections.deque.popleft() O(1).',
        'Replace nested loops searching for duplicates with a set() or dict().',
        'Always state both Time Complexity and Space Complexity after solving a problem.'
      ],
      codeLang: 'python',
      code: `# SLOW: O(n^2) nested scan
def has_duplicate_slow(nums: list[int]) -> bool:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

# FAST: O(n) time, O(n) space using hash set
def has_duplicate_fast(nums: list[int]) -> bool:
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False`,
      traps: [
        'Using list.pop(0) inside a BFS loop silently turns an O(N) algorithm into O(N²)—always use collections.deque.',
        'Ignoring space complexity when recursion depth or extra hash maps consume O(N) memory.'
      ],
      drill: 'Solve Contains Duplicate and Valid Anagram in Python using dict/Counter and write their Time & Space Big-O in comments.',
      quiz: {
        question: 'What is the time complexity of checking "if x in my_set" vs "if x in my_list" for N items in Python?',
        options: [
          'O(1) average for set, O(N) for list',
          'O(log N) for set, O(1) for list',
          'O(N) for both',
          'O(1) for both'
        ],
        correctIndex: 0,
        explanation: 'Sets and dicts use hash tables for O(1) average lookups, while list membership scans elements sequentially in O(N).'
      },
      links: [
        { label: 'NeetCode Roadmap', url: 'https://neetcode.io/roadmap' },
        { label: 'Python TimeComplexity Wiki', url: 'https://wiki.python.org/moin/TimeComplexity' }
      ]
    },
    {
      id: 'l-32', num: 32, phaseId: 'phase-7', time: '45 min', level: 'Core',
      tags: ['DSA', 'Python'],
      title: 'Arrays, Hash Maps & Sliding Window',
      takeaway: 'Trade O(N) space for O(1) complement lookups with Hash Maps, and maintain contiguous subarrays in O(N) via Sliding Window.',
      mentalModel: 'Hash Maps trade O(N) space to give O(1) complement lookups (Two Sum). Sliding Window maintains a dynamic [left..right] subarray in O(N) time instead of re-scanning every substring.',
      useCase: 'Solving the most common interview patterns (Two Sum, Group Anagrams, Longest Substring Without Repeating Characters) cleanly in Python.',
      steps: [
        'For pair/complement problems, store value -> index in a dict as you iterate once.',
        'For contiguous subarray/substring problems, expand the right pointer.',
        'When a constraint breaks (e.g. duplicate char), shrink the left pointer in a while loop.',
        'Track the best window length (right - left + 1) at each step.'
      ],
      codeLang: 'python',
      code: `# 1. Two Sum — O(n) time, O(n) space
def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in seen:
            return [seen[diff], i]
        seen[n] = i
    return []

# 2. Longest Substring Without Repeating Characters — O(n)
def length_of_longest_substring(s: str) -> int:
    chars, left, best = set(), 0, 0
    for right, ch in enumerate(s):
        while ch in chars:
            chars.remove(s[left])
            left += 1
        chars.add(ch)
        best = max(best, right - left + 1)
    return best`,
      traps: [
        'Forgetting to remove s[left] from the set before incrementing left += 1.',
        'In Two Sum, checking the same element twice if you pre-populate the map carelessly.'
      ],
      drill: 'Trace length_of_longest_substring("pwwkew") on paper step-by-step for every value of left and right.',
      quiz: {
        question: 'In Sliding Window, why is the nested "while ch in chars:" loop still O(N) overall time instead of O(N²)?',
        options: [
          'Each character is added once and removed at most once—both pointers only move forward',
          'Python optimizes while loops to O(1)',
          'set.remove() takes O(N) time',
          'The string is automatically sorted first'
        ],
        correctIndex: 0,
        explanation: 'Amortized O(N): right visits each index once and left moves at most N total steps across the entire run.'
      },
      links: [
        { label: 'NeetCode 150 Practice', url: 'https://neetcode.io/practice' }
      ]
    },
    {
      id: 'l-33', num: 33, phaseId: 'phase-7', time: '45 min', level: 'Core',
      tags: ['DSA', 'Python'],
      title: 'Two Pointers, Stacks & Queues',
      takeaway: 'Use LIFO stacks for nested symbol matching and converging Two Pointers to scan sorted/array bounds in O(1) space.',
      mentalModel: 'Two Pointers converge from opposite ends of a sorted/indexed array in O(N) time and O(1) space. Stacks (LIFO) match nested structures like brackets or undo history.',
      useCase: 'Validating nested JSON/HTML brackets with a stack and optimizing area/pair problems with two pointers.',
      steps: [
        'Use a Python list as a Stack: .append() to push, .pop() to pop in O(1).',
        'Always check if stack is non-empty before calling stack.pop().',
        'For Two Pointers, start l = 0, r = len(arr) - 1 and move the pointer that can improve the result.',
        'Verify empty input and single-element edge cases.'
      ],
      codeLang: 'python',
      code: `# Valid Parentheses — O(n) time, O(n) space
def is_valid_brackets(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0

# Container With Most Water — O(n) time, O(1) space
def max_area(height: list[int]) -> int:
    l, r, best = 0, len(height) - 1, 0
    while l < r:
        best = max(best, min(height[l], height[r]) * (r - l))
        if height[l] < height[r]: l += 1
        else: r -= 1
    return best`,
      traps: [
        'Returning True at the end of Valid Parentheses without checking len(stack) == 0 (fails on input "((").',
        'Using <= instead of < in while l < r can compare an element with itself.'
      ],
      drill: 'Solve Valid Palindrome and Min Stack in Python without looking at solutions.',
      quiz: {
        question: 'What does is_valid_brackets("((") return if you write "return True" instead of "return len(stack) == 0"?',
        options: [
          'It wrongly returns True because unclosed opening brackets remain on the stack',
          'It raises an IndexError',
          'It returns False correctly',
          'It enters an infinite loop'
        ],
        correctIndex: 0,
        explanation: 'Unmatched opening brackets never trigger a closing bracket check, so the stack is still non-empty at loop end.'
      },
      links: [
        { label: 'NeetCode Practice', url: 'https://neetcode.io/practice' }
      ]
    },
    {
      id: 'l-34', num: 34, phaseId: 'phase-7', time: '50 min', level: 'Intermediate',
      tags: ['DSA', 'Python'],
      title: 'Trees, Graphs, Recursion & BFS/DFS',
      takeaway: 'Use DFS for recursive tree/component exploration and deque-based BFS for level order or unweighted shortest paths; track visited on graphs.',
      mentalModel: 'DFS (Recursion/Stack) goes deep down one branch first—great for tree height, path sums, and connected components. BFS (Queue via deque) explores level-by-level—essential for shortest paths in unweighted graphs.',
      useCase: 'Traversing nested category trees, organizational charts, or grid/graph shortest-path interview questions.',
      steps: [
        'Every recursive DFS needs a clear base case (e.g., if not node: return 0).',
        'For BFS, initialize q = deque([root]) and loop for _ in range(len(q)): to process one level at a time.',
        'On graphs/grids, ALWAYS maintain a visited set to prevent infinite cycles.',
        'Check grid bounds: 0 <= r < rows and 0 <= c < cols.'
      ],
      codeLang: 'python',
      code: `from collections import deque

# Recursive DFS: Max Depth of Binary Tree — O(n)
def max_depth(root) -> int:
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))

# Iterative BFS: Level Order Traversal — O(n)
def level_order(root) -> list[list[int]]:
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res`,
      traps: [
        'Forgetting the visited set in graph/grid traversal causes RecursionError or infinite loops.',
        'Using list.pop(0) instead of deque.popleft() degrades BFS performance.'
      ],
      drill: 'Solve Invert Binary Tree (DFS) and Number of Islands (Grid DFS/BFS) in Python.',
      quiz: {
        question: 'Which traversal guarantees finding the shortest path (fewest edges) in an unweighted graph?',
        options: [
          'Breadth-First Search (BFS) using a queue',
          'Recursive Depth-First Search (DFS)',
          'Pre-order traversal without a visited set',
          'Binary Search'
        ],
        correctIndex: 0,
        explanation: 'BFS expands nodes wave-by-wave by distance from the start, so the first time it reaches a target is guaranteed shortest.'
      },
      links: [
        { label: 'VisuAlgo Visualizations', url: 'https://visualgo.net/' },
        { label: 'NeetCode Trees & Graphs', url: 'https://neetcode.io/roadmap' }
      ]
    },
    {
      id: 'l-35', num: 35, phaseId: 'phase-7', time: '50 min', level: 'Intermediate',
      tags: ['DSA', 'Python'],
      title: 'Dynamic Programming & Explaining Architecture in Interviews',
      takeaway: 'Turn overlapping recursion into O(N) DP via memoization or bottom-up state, and practice a crisp 5-point defense of your live app.',
      mentalModel: 'Dynamic Programming is simply recursion + caching overlapping subproblems (Memoization) or building answers bottom-up. In 2026 interviews, pairing solid DSA with the ability to defend your live full-stack architecture gets offers.',
      useCase: 'Solving Climbing Stairs / Coin Change cleanly AND walking an interviewer through your live React + DRF + Postgres app without freezing.',
      steps: [
        'Identify the recurrence relation (e.g. ways(n) = ways(n-1) + ways(n-2)) and base cases.',
        'Cache subproblems with @lru_cache or a memo dict to turn O(2^N) into O(N).',
        'Prepare your 5-point Project Defense: Problem -> Architecture Diagram -> DB Schema -> Hardest Bug Fixed -> Scaling Trade-offs.',
        'Practice explaining one PR or bug fix out loud in 2 minutes.'
      ],
      codeLang: 'python',
      code: `from functools import lru_cache

# Top-Down Memoized DP: Climbing Stairs — O(n) time & space
@lru_cache(maxsize=None)
def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    return climb_stairs(n - 1) + climb_stairs(n - 2)

# Bottom-Up O(1) space DP
def climb_stairs_iter(n: int) -> int:
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
      traps: [
        'Memorizing DP code without understanding the state transition fails the moment an interviewer tweaks the constraint.',
        'Saying "AI generated that part" during a project walkthrough—always own every line you ship.'
      ],
      drill: 'Record a 3-minute voice memo explaining how a POST request travels from your React form through DRF, JWT, and PostgreSQL.',
      quiz: {
        question: 'What is the time complexity improvement of adding @lru_cache to naive recursive climb_stairs(n)?',
        options: [
          'Drops from exponential O(2^N) to linear O(N)',
          'Drops from O(N²) to O(log N)',
          'Changes space complexity to O(1) automatically',
          'No change—it only saves syntax lines'
        ],
        correctIndex: 0,
        explanation: 'Memoization computes each subproblem state 1..N once instead of branching into an exponential tree of duplicate calls.'
      },
      links: [
        { label: 'NeetCode DP', url: 'https://neetcode.io/roadmap' },
        { label: 'Tech Interview Handbook', url: 'https://www.techinterviewhandbook.org/' }
      ]
    }
  ];

  const FLOW_STAGES = [
    {
      step: '01',
      name: 'React UI & State',
      tag: 'Browser • :5173 / Vercel',
      what: 'User submits the "Create Task" controlled form. React prevents default reload, sets loading=true, and prepares the JSON body.',
      payload: `// React Submit Handler
setLoading(true);
const body = JSON.stringify({ title: "Fix RLS policy", status: "todo" });`,
      error: 'Uncaught TypeError: Cannot read properties of undefined / Stale State',
      fix: 'Ensure inputs are controlled with default empty strings ("") and never mutate state arrays in place.'
    },
    {
      step: '02',
      name: 'HTTP Request & JWT',
      tag: 'Network • HTTPS',
      what: 'Browser sends an HTTP POST request with Content-Type: application/json and the JWT Access Token in the Authorization header.',
      payload: `POST /api/tasks/ HTTP/1.1
Host: api.yourapp.onrender.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...`,
      error: '401 Unauthorized (Expired or missing JWT)',
      fix: 'Inspect the Network tab Request Headers. Confirm "Bearer " prefix is present and trigger /api/token/refresh/ on 401.'
    },
    {
      step: '03',
      name: 'CORS & Django Middleware',
      tag: 'Django Entry',
      what: 'Browser sends an OPTIONS preflight check. django-cors-headers verifies the Origin is in CORS_ALLOWED_ORIGINS before Django routes the request.',
      payload: `Access-Control-Allow-Origin: https://your-app.vercel.app
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS`,
      error: 'CORS policy: No Access-Control-Allow-Origin header present',
      fix: 'Place CorsMiddleware at the top of MIDDLEWARE and add the exact frontend origin (NO trailing slash) to CORS_ALLOWED_ORIGINS.'
    },
    {
      step: '04',
      name: 'DRF Serializer & View',
      tag: 'API Layer',
      what: 'DRF authenticates the JWT, checks IsAuthenticated permissions, and runs TaskSerializer.is_valid() to validate types and rules.',
      payload: `// Validation failure example (400 Bad Request)
{
  "title": ["This field may not be blank."],
  "budget": ["Budget cannot be negative."]
}`,
      error: '400 Bad Request or 403 Forbidden',
      fix: 'Read the JSON response body in Network tab—DRF tells you the exact field that failed validation. For 403, check permission_classes.'
    },
    {
      step: '05',
      name: 'Django ORM & SQL',
      tag: 'Query Builder',
      what: 'perform_create() attaches owner=request.user and Django ORM translates Task.objects.create(...) into a parameterized SQL INSERT.',
      payload: `INSERT INTO "tasks_task" ("project_id", "title", "status", "created_at")
VALUES (7, 'Fix RLS policy', 'todo', '2026-12-01T10:00:00Z')
RETURNING "tasks_task"."id";`,
      error: 'IntegrityError (NOT NULL constraint failed) or Slow N+1 Queries',
      fix: 'Ensure required ForeignKeys are passed in perform_create() and use select_related()/prefetch_related() on list queries.'
    },
    {
      step: '06',
      name: 'PostgreSQL / Supabase',
      tag: 'Database Layer',
      what: 'PostgreSQL writes the row inside an ACID transaction, updates B-Tree indexes, and returns the created record back up the chain as HTTP 201 Created.',
      payload: `HTTP/1.1 201 Created
{ "id": 104, "title": "Fix RLS policy", "status": "todo" }`,
      error: '500 Server Error (OperationalError: SSL required / Connection refused)',
      fix: 'Check Render Logs. Verify DATABASE_URL is set, ssl_require=True is enabled for Supabase, and python manage.py migrate ran during build.'
    }
  ];

  const FLOW_SCENARIOS = [
    {
      id: 'happy',
      label: 'Happy Path (201 Created)',
      statusBadge: '201 CREATED',
      tone: 'success',
      failStage: null,
      summary: 'Valid JWT + matching CORS + valid Serializer passes cleanly through ORM and commits to PostgreSQL.',
      trace: [
        'Stage 01: React serializes JSON payload & disables submit button.',
        'Stage 02: HTTPS POST carries valid Bearer Access Token.',
        'Stage 03: Preflight OPTIONS matches CORS_ALLOWED_ORIGINS.',
        'Stage 04: TaskSerializer.is_valid() succeeds; IsAuthenticated passes.',
        'Stage 05: ORM runs parameterized INSERT with owner=request.user.',
        'Stage 06: PostgreSQL commits ACID transaction -> 201 Created returned.'
      ]
    },
    {
      id: 'jwt-expired',
      label: 'Expired JWT (401)',
      statusBadge: '401 UNAUTHORIZED',
      tone: 'warning',
      failStage: 1,
      summary: 'Access token expired after 15 minutes; DRF rejects at authentication before hitting views or DB.',
      trace: [
        'Stage 01: React sends POST /api/tasks/ with stale localStorage token.',
        'Stage 02 [STOP]: SimpleJWT rejects expired token -> HTTP 401 Unauthorized.',
        'Fix: Intercept 401 in authFetch(), call POST /api/token/refresh/, retry once.'
      ]
    },
    {
      id: 'cors-slash',
      label: 'CORS Trailing Slash',
      statusBadge: 'PREFLIGHT BLOCKED',
      tone: 'danger',
      failStage: 2,
      summary: 'CORS_ALLOWED_ORIGINS accidentally had a trailing "/" so browser blocks the response.',
      trace: [
        'Stage 01: React initiates cross-origin POST from https://app.vercel.app.',
        'Stage 02: Browser automatically sends OPTIONS preflight check.',
        'Stage 03 [STOP]: Origin mismatch ("https://app.vercel.app/" !== "https://app.vercel.app").',
        'Fix: Remove trailing slash in settings.py and put CorsMiddleware at top.'
      ]
    },
    {
      id: 'bad-payload',
      label: 'Bad Input (400)',
      statusBadge: '400 BAD REQUEST',
      tone: 'warning',
      failStage: 3,
      summary: 'Serializer catches negative budget before any SQL INSERT happens.',
      trace: [
        'Stage 01: React sends { title: "Deploy", budget: -50 }.',
        'Stage 02: Bearer JWT valid.',
        'Stage 03: CORS origin allowed.',
        'Stage 04 [STOP]: TaskSerializer.validate_budget() raises ValidationError -> 400 JSON.',
        'Fix: Display server field errors inline under the form input.'
      ]
    }
  ];

  const LESSON_ENRICHMENTS = {
    'l-1': {
      visual: '[Browser DOM Tree]\n<header> -> <nav>\n<main>   -> <form> -> <label for="id"> + <input name="title" required>\n                  -> <button type="submit"> (Enter key works natively)',
      quiz2: {
        question: 'Which HTML element gives keyboard Tab focus, Enter/Space activation, and screen-reader role out of the box?',
        options: ['<button type="button">', '<div onclick="...">', '<span role="text">', '<p tabindex="0">'],
        correctIndex: 0,
        explanation: 'Native <button> elements ship with built-in keyboard handling and ARIA semantics that clickable <div> tags lack.'
      }
    },
    'l-2': {
      visual: '[1D Axis: Flexbox]  [Item]  [Item]  [Item]  (Navbar / Controls)\n[2D Grid: CSS Grid]  repeat(auto-fit, minmax(260px, 1fr)) -> 1 col mobile -> 3 cols desktop',
      quiz2: {
        question: 'Which CSS declaration ensures padding and border stay INSIDE an element’s declared width?',
        options: ['box-sizing: border-box;', 'box-sizing: content-box;', 'overflow: hidden;', 'display: inline-flex;'],
        correctIndex: 0,
        explanation: 'border-box includes padding and border inside width/height so 100% width boxes never overflow horizontally.'
      }
    },
    'l-3': {
      visual: 'Raw API JSON Array\n  ├─ .filter(active)  -> smaller array\n  ├─ .map(shapeUI)    -> UI objects\n  └─ .reduce(sum, 0)  -> single total metric',
      quiz2: {
        question: 'Which array method returns a NEW array of the same length with each item transformed?',
        options: ['.map()', '.forEach()', '.push()', '.splice()'],
        correctIndex: 0,
        explanation: '.map() returns a new transformed array without mutating the source; .forEach() returns undefined.'
      }
    },
    'l-4': {
      visual: 'Click on <button data-action="delete" data-id="7">\n   ▲ bubbles up to ONE listener on <ul id="taskList">\n   └─ e.target.closest("button[data-action]") reads dataset',
      quiz2: {
        question: 'Which DOM property safely renders untrusted user input without executing injected HTML/JS?',
        options: ['element.textContent', 'element.innerHTML', 'element.outerHTML', 'document.write()'],
        correctIndex: 0,
        explanation: 'textContent treats everything as literal text, blocking <script> and onerror XSS attacks.'
      }
    },
    'l-5': {
      visual: 'await fetch(url)\n  ├─ Network Error       -> catch(err)\n  ├─ HTTP 404 / 500      -> res.ok === false (must throw manually!)\n  └─ HTTP 200 / 201      -> await res.json()\n  └─ finally { setLoading(false) }',
      quiz2: {
        question: 'Why should loading spinners always be turned off inside a finally { } block?',
        options: [
          'finally runs whether the fetch succeeds OR throws an error, preventing stuck spinners',
          'finally runs before the fetch starts',
          'try blocks cannot update UI state',
          'finally automatically retries failed requests'
        ],
        correctIndex: 0,
        explanation: 'Putting setLoading(false) in finally guarantees the UI recovers cleanly after both 200 OK and network/HTTP errors.'
      }
    },
    'l-6': {
      visual: 'Parent (<Dashboard>) ── props (data) ──▶ Child (<TaskCard>)\nParent (<Dashboard>) ◀── callback onToggle(id) ── Child',
      quiz2: {
        question: 'Why should list items in React use a stable unique ID as key={item.id} instead of array index?',
        options: [
          'Reordering or deleting items with index keys shifts component state onto the wrong item',
          'React forbids numbers as keys',
          'Array index keys disable CSS Tailwind classes',
          'IDs automatically memoize the entire app'
        ],
        correctIndex: 0,
        explanation: 'Index keys tie DOM/state identity to position rather than the underlying record, causing glitches on inserts/deletes.'
      }
    },
    'l-7': {
      visual: 'Old State: [A, B] (ref #1)\n  ✗ tasks.push(C)     -> same ref #1 -> React skips render\n  ✓ [...tasks, C]     -> new ref #2  -> React updates DOM',
      quiz2: {
        question: 'What is the cleanest immutable way to delete a task with id === 5 from tasks state?',
        options: [
          'setTasks(prev => prev.filter(t => t.id !== 5))',
          'tasks.splice(5, 1); setTasks(tasks)',
          'delete tasks[5]; setTasks(tasks)',
          'setTasks(prev => prev.pop())'
        ],
        correctIndex: 0,
        explanation: '.filter() returns a brand-new array excluding the deleted item without mutating previous state.'
      }
    },
    'l-8': {
      visual: 'Type "d" -> fetch #1 (signal A) -> Type "dj" -> cleanup aborts signal A -> fetch #2 (signal B) wins!',
      quiz2: {
        question: 'What happens when a useEffect omits its dependency array completely (no second argument)?',
        options: [
          'The effect runs after EVERY single render, risking an infinite fetch/setState loop',
          'The effect runs only once on mount',
          'React throws a syntax error',
          'The cleanup function never runs'
        ],
        correctIndex: 0,
        explanation: 'No dependency array means run on every render; pass [] for mount-only or [query] to sync with specific values.'
      }
    },
    'l-9': {
      visual: 'URL "/projects/42"\n  └─ <ProtectedRoute user={user}>\n       ├─ user exists -> renders <Outlet /> (<ProjectDetail />)\n       └─ user null   -> <Navigate to="/login" replace />',
      quiz2: {
        question: 'If your React app hides an Admin button using <ProtectedRoute>, is your backend still required to verify admin permissions?',
        options: [
          'Yes—anyone can call your API directly with curl/Postman bypassing React',
          'No—React Router encrypts API endpoints',
          'Only when using HTTP instead of HTTPS',
          'Only if you use Vite instead of Next.js'
        ],
        correctIndex: 0,
        explanation: 'Client-side route guards are strictly UX; authorization must always be enforced on the server.'
      }
    },
    'l-10': {
      visual: 'AuthContext (low-frequency: user, logout)\n  └─ Navbar / Dashboard / Settings read via useAuth()\nSearchInput (high-frequency keystrokes) -> local useState -> useDebounce(300ms)',
      quiz2: {
        question: 'Which rule MUST every React hook (useState, useEffect, useAuth) obey?',
        options: [
          'Call hooks only at the top level of React components/custom hooks—never inside loops or if blocks',
          'Call hooks inside event handlers only',
          'Always return JSX from custom hooks',
          'Prefix hooks with get instead of use'
        ],
        correctIndex: 0,
        explanation: 'React tracks hook state by call order across renders; conditional calls break hook alignment.'
      }
    },
    'l-11': {
      visual: 'Project Folder\n  ├─ .venv/            (isolated Python packages)\n  ├─ requirements.txt  (pip freeze snapshot)\n  └─ @wraps decorator  (timing / auth wrapper around typed functions)',
      quiz2: {
        question: 'Why do we add @wraps(fn) inside a Python decorator’s wrapper function?',
        options: [
          'It preserves the wrapped function’s __name__ and docstring for debugging and logs',
          'It compiles Python to C automatically',
          'It creates a virtual environment',
          'It bypasses Python type hints'
        ],
        correctIndex: 0,
        explanation: 'Without @functools.wraps(fn), fn.__name__ becomes "wrapper", breaking logs, DRF view names, and docs.'
      }
    },
    'l-12': {
      visual: 'HTTP Request -> Middleware -> config/urls.py -> app/urls.py -> View -> Model -> JsonResponse',
      quiz2: {
        question: 'In a clean Django architecture, where should reusable business logic live rather than bloating views.py?',
        options: [
          'In models or dedicated service helper functions',
          'Inside HTML templates',
          'Inside urls.py path strings',
          'Inside settings.py'
        ],
        correctIndex: 0,
        explanation: 'Keeping views thin (parse request -> call model/service -> return response) makes logic testable and reusable.'
      }
    },
    'l-13': {
      visual: 'users.User (AbstractUser)\n   └── 1:N ──▶ Project (owner FK)\n                  └── 1:N ──▶ Task (project FK, status [indexed])',
      quiz2: {
        question: 'What does setting related_name="tasks" on Task.project = ForeignKey(Project, ...) enable?',
        options: [
          'Clean reverse queries like project.tasks.all() instead of project.task_set.all()',
          'Automatic PostgreSQL password encryption',
          'Skipping makemigrations',
          'Deleting Task records without cascading'
        ],
        correctIndex: 0,
        explanation: 'related_name gives the parent model a readable attribute name for accessing its child QuerySet.'
      }
    },
    'l-14': {
      visual: 'Unoptimized loop: 1 query (tasks) + N queries (task.project) = 101 queries\nselect_related("project"): 1 SQL INNER JOIN = 1 query!',
      quiz2: {
        question: 'When should you prefer queryset.count() over len(queryset)?',
        options: [
          'When you only need the number of rows—count() runs SQL COUNT(*) without loading objects into RAM',
          'When you want to load all rows into Python memory first',
          'count() only works on SQLite',
          'len() runs faster on 1 million rows'
        ],
        correctIndex: 0,
        explanation: 'len(qs) evaluates the entire QuerySet and instantiates every Python model object; qs.count() asks the DB for a single integer.'
      }
    },
    'l-15': {
      visual: 'Request -> [TimingMiddleware] -> [Session] -> [Auth] -> View -> Response (+ X-Duration-Ms)',
      quiz2: {
        question: 'What happens to database records created during a Django TestCase method?',
        options: [
          'They run in an isolated test database and roll back cleanly after each test',
          'They are permanently saved to your production Supabase database',
          'They require Docker to run',
          'They skip model field validation'
        ],
        correctIndex: 0,
        explanation: 'Django’s TestCase wraps each test in a transaction against a temporary test DB so tests stay fast and isolated.'
      }
    },
    'l-16': {
      visual: 'GET /api/tasks/ -> 200 OK   | POST /api/tasks/ -> 201 Created\nPATCH /api/tasks/5/ -> 200   | DELETE /api/tasks/5/ -> 204 No Content',
      quiz2: {
        question: 'Which HTTP status code should a REST API return when a client omits or sends an expired JWT token?',
        options: ['401 Unauthorized', '200 OK', '404 Not Found', '502 Bad Gateway'],
        correctIndex: 0,
        explanation: '401 signals missing or invalid authentication credentials so the client knows to refresh or redirect to login.'
      }
    },
    'l-17': {
      visual: 'Incoming JSON ─▶ TaskSerializer(data=req.data)\n  ├─ is_valid() == False ─▶ 400 Bad Request + field errors\n  └─ is_valid() == True  ─▶ clean validated_data ─▶ DB',
      quiz2: {
        question: 'Why is specifying explicit fields = [...] on a DRF ModelSerializer safer than fields = "__all__"?',
        options: [
          'It prevents accidentally leaking sensitive columns (like password hashes or internal flags) if the model grows',
          '__all__ disables JSON serialization',
          'Explicit fields bypass database migrations',
          '__all__ only works on GET requests'
        ],
        correctIndex: 0,
        explanation: 'Explicit field allowlisting ensures newly added model fields are never exposed over the API by mistake.'
      }
    },
    'l-18': {
      visual: 'TaskViewSet\n  ├─ List (GET /tasks/)     ──▶ get_queryset().filter(project__owner=request.user)\n  └─ Detail (PATCH /tasks/9/) ─▶ get_queryset() + IsOwnerOrReadOnly check',
      quiz2: {
        question: 'Where should you assign the authenticated owner when creating a record in a DRF ViewSet?',
        options: [
          'Inside perform_create(self, serializer): serializer.save(owner=self.request.user)',
          'Trust whatever user_id the client sends in JSON',
          'Inside React localStorage only',
          'Inside settings.CORS_ALLOWED_ORIGINS'
        ],
        correctIndex: 0,
        explanation: 'Injecting owner server-side from self.request.user stops clients from forging records under another user’s ID.'
      }
    },
    'l-19': {
      visual: 'Login -> Access (15m) + Refresh (7d)\nAPI Call -> 401 Expired -> POST /api/token/refresh/ -> New Access -> Retry API Call',
      quiz2: {
        question: 'Why do JWT setups use a short-lived Access token (15m) paired with a Refresh token (7d)?',
        options: [
          'Short access tokens limit damage if leaked, while refresh tokens keep users logged in smoothly',
          'Access tokens cannot be sent over HTTPS',
          'Refresh tokens are stored in CSS',
          'JWT signatures expire only on page refresh'
        ],
        correctIndex: 0,
        explanation: 'Because stateless access tokens cannot easily be revoked before exp, keeping them short-lived limits exposure.'
      }
    },
    'l-20': {
      visual: 'Browser (:5173) ──OPTIONS preflight──▶ Django CorsMiddleware (top of MIDDLEWARE)\n  └─ Checks exact origin match (no trailing "/") -> returns Access-Control-Allow-Origin',
      quiz2: {
        question: 'Why should REST list endpoints enable pagination (e.g., PAGE_SIZE: 20) early?',
        options: [
          'Unbounded list queries can dump tens of thousands of rows, spiking DB memory and mobile load times',
          'PostgreSQL refuses to return more than 20 rows without it',
          'React cannot map over arrays larger than 20',
          'Pagination replaces JWT authentication'
        ],
        correctIndex: 0,
        explanation: 'Pagination keeps response payloads small, predictable, and fast as database tables grow.'
      }
    },
    'l-21': {
      visual: 'with transaction.atomic():\n  SELECT ... FOR UPDATE (locks row)\n  check seats_left >= 1\n  UPDATE seats_left = F("seats_left") - 1\n  INSERT Booking  ──▶ Both commit or BOTH roll back!',
      quiz2: {
        question: 'What happens if you catch and swallow an Exception inside a "with transaction.atomic():" block without re-raising?',
        options: [
          'Django thinks the block succeeded and commits partial changes instead of rolling back',
          'PostgreSQL deletes the entire table',
          'transaction.atomic() automatically retries 5 times',
          'Nothing—Django always rolls back when any exception occurs even if caught'
        ],
        correctIndex: 0,
        explanation: 'transaction.atomic() rolls back only when an unhandled exception exits the with-block.'
      }
    },
    'l-22': {
      visual: 'CTE (WITH user_spend AS (...)) -> LEFT JOIN orders ON paid -> GROUP BY user -> COALESCE(SUM, 0)',
      quiz2: {
        question: 'In SQL, what is the difference between WHERE and HAVING?',
        options: [
          'WHERE filters individual rows BEFORE grouping; HAVING filters grouped aggregates AFTER GROUP BY',
          'HAVING runs before FROM',
          'WHERE can filter SUM() and COUNT() directly',
          'They are identical aliases'
        ],
        correctIndex: 0,
        explanation: 'Use WHERE to narrow raw table rows first, and HAVING to filter aggregated buckets like HAVING SUM(amount) > 100.'
      }
    },
    'l-23': {
      visual: 'No Index: Seq Scan (reads 500,000 rows -> 1200ms)\nComposite B-Tree (user_id, status): Index Scan (reads ~12 rows -> 4ms)',
      quiz2: {
        question: 'Why shouldn’t you blindly create an index on every single column of a table?',
        options: [
          'Every INSERT, UPDATE, and DELETE must also update all indexes, slowing writes and using extra disk/RAM',
          'PostgreSQL allows max 1 index per database',
          'Indexes make SELECT queries slower',
          'Indexes delete duplicate rows'
        ],
        correctIndex: 0,
        explanation: 'Indexes accelerate reads at the cost of write overhead and storage—index columns used in real WHERE/JOIN/ORDER BY paths.'
      }
    },
    'l-24': {
      visual: 'Browser (anon key + user JWT) ─▶ Supabase Postgres\n  └─ RLS Policy evaluates: auth.uid() = user_id ─▶ returns ONLY user’s rows',
      quiz2: {
        question: 'What happens if you create a public table in Supabase and forget to enable Row Level Security (RLS)?',
        options: [
          'Anyone with your public project URL and anon key can read or modify every row in that table',
          'Supabase blocks all queries including authenticated users',
          'Postgres automatically enables RLS on deploy',
          'Only SELECT works; INSERT fails'
        ],
        correctIndex: 0,
        explanation: 'PostgREST exposes tables in the public schema via the anon key—always enable RLS and define explicit policies.'
      }
    },
    'l-25': {
      visual: 'Cache-Aside:\n  1. cache.get(key) -> HIT? Return in ~1ms!\n  2. MISS -> Query Postgres -> cache.set(key, data, timeout=300)',
      quiz2: {
        question: 'Which database is generally the best default for structured relational business data like users, orders, and invoices?',
        options: [
          'PostgreSQL (relational SQL)',
          'Redis (ephemeral in-memory key-value)',
          'Browser localStorage',
          'Plain CSV files'
        ],
        correctIndex: 0,
        explanation: 'Use PostgreSQL for durable relational integrity and transactions; layer Redis on top for caching, rate limits, and queues.'
      }
    },
    'l-26': {
      visual: 'main ──(branch)──▶ feat/task-filtering ──(PR + CI green)──▶ merge back to main',
      quiz2: {
        question: 'Which files should ALWAYS be listed in .gitignore before your first commit?',
        options: [
          '.env, .venv/, __pycache__/, node_modules/, db.sqlite3',
          'README.md and manage.py',
          'requirements.txt and Dockerfile',
          'src/App.jsx and urls.py'
        ],
        correctIndex: 0,
        explanation: 'Secrets, virtualenvs, dependency caches, and local dev databases pollute Git history and leak credentials.'
      }
    },
    'l-27': {
      visual: 'Same Codebase\n  ├─ Local Dev: DEBUG=True, SQLite default, localhost CORS\n  └─ Prod Env:  DEBUG=False, DATABASE_URL=Supabase, HTTPS CSRF_TRUSTED_ORIGINS',
      quiz2: {
        question: 'When deploying Django behind HTTPS (like Render), what missing setting often breaks Admin/POST form login with 403 CSRF verification failed?',
        options: [
          'CSRF_TRUSTED_ORIGINS missing the "https://..." origin',
          'Using Python 3.12 instead of 3.10',
          'Missing README.md',
          'Setting DEBUG=False'
        ],
        correctIndex: 0,
        explanation: 'Django 4+ requires full scheme + host entries (https://your-app.onrender.com) in CSRF_TRUSTED_ORIGINS.'
      }
    },
    'l-28': {
      visual: 'Internet -> Gunicorn (multi-worker WSGI)\n              ├─ Dynamic API -> Django Views\n              └─ /static/*   -> WhiteNoise (compressed)\n              └─ User Media  -> S3 / Supabase Storage',
      quiz2: {
        question: 'Why must you NOT use Django’s "python manage.py runserver" in production?',
        options: [
          'It is a single-threaded dev server without production hardening or concurrency',
          'runserver does not support PostgreSQL',
          'runserver deletes static files',
          'runserver only works on macOS'
        ],
        correctIndex: 0,
        explanation: 'Use a production WSGI/ASGI server like Gunicorn behind the platform proxy for concurrent workers and stability.'
      }
    },
    'l-29': {
      visual: 'Dockerfile Layer Cache:\n  1. FROM python:3.12-slim\n  2. COPY requirements.txt . -> RUN pip install (cached!)\n  3. COPY . .               -> CMD gunicorn',
      quiz2: {
        question: 'Why should PostgreSQL inside docker-compose.yml mount a named volume (e.g. pgdata:/var/lib/postgresql/data)?',
        options: [
          'So database data survives container restarts and recreations',
          'To expose Postgres publicly without a password',
          'To skip running Django migrations',
          'To make Docker images smaller'
        ],
        correctIndex: 0,
        explanation: 'Container writable layers vanish when a container is removed; named volumes persist DB files safely on the host.'
      }
    },
    'l-30': {
      visual: 'git push -> GitHub Actions CI (python manage.py test)\n              ├─ Red X  -> fix before merge\n              └─ Green ✓ -> Render / Vercel auto-deploy -> verify live on phone',
      quiz2: {
        question: 'What is the primary purpose of running tests in GitHub Actions CI on every pull request?',
        options: [
          'Catch regressions automatically before broken code reaches main or production',
          'Replace Docker Compose locally',
          'Store production SECRET_KEY publicly in git',
          'Disable CORS checks'
        ],
        correctIndex: 0,
        explanation: 'Automated CI ensures every commit passes migrations and tests in a clean environment.'
      }
    },
    'l-31': {
      visual: 'O(1) Hash lookup (set/dict)  ◀  O(log N) Binary Search  ◀  O(N) Scan  ◀  O(N²)',
      quiz2: {
        question: 'Why is collections.deque.popleft() preferred over list.pop(0) for a queue in Python?',
        options: [
          'deque.popleft() is O(1), whereas list.pop(0) shifts all elements in O(N)',
          'list.pop(0) removes the last item',
          'deque only stores integers',
          'list.pop(0) is not built into Python 3'
        ],
        correctIndex: 0,
        explanation: 'Popping from index 0 of a dynamic array forces every remaining element to shift left, turning O(N) loops into O(N²).'
      }
    },
    'l-32': {
      visual: 'Window [left ... right]\n  right advances ─▶ adds ch to set\n  duplicate found? ─▶ shrink left until valid ─▶ update max(best, right - left + 1)',
      quiz2: {
        question: 'In Two Sum, what do we store in the seen dict as we iterate once through nums?',
        options: [
          'seen[number] = index, so we can check if (target - num) already appeared in O(1)',
          'seen[index] = target',
          'A sorted copy of the entire array at each index',
          'Only even numbers'
        ],
        correctIndex: 0,
        explanation: 'Mapping value -> index lets each iteration check the complement (target - n) in constant time.'
      }
    },
    'l-33': {
      visual: 'Two Pointers: [l -> ... <- r] converge in O(N) time, O(1) space\nStack (LIFO): push "(" -> pop on ")" -> check empty at end',
      quiz2: {
        question: 'In Container With Most Water using Two Pointers (l, r), which pointer should you move inward each step?',
        options: [
          'Move the pointer pointing to the SHORTER line, because only a taller line can increase area as width shrinks',
          'Always move the left pointer',
          'Move the taller line inward',
          'Move both pointers every iteration'
        ],
        correctIndex: 0,
        explanation: 'Area is bounded by min(height[l], height[r]) * width; moving the taller side can never increase the bottleneck height.'
      }
    },
    'l-34': {
      visual: 'DFS (Recursion / Stack): goes deep down one branch (base case: if not node)\nBFS (deque): level-by-level wave (for _ in range(len(q)):)',
      quiz2: {
        question: 'When traversing a graph or 2D grid with DFS/BFS, what stops your code from looping forever on cycles?',
        options: [
          'Tracking visited nodes/cells in a visited set before or upon visiting',
          'Using a list instead of a tuple',
          'Increasing recursion limit to 1,000,000',
          'Sorting the adjacency list'
        ],
        correctIndex: 0,
        explanation: 'Graphs can have cycles and 4-directional grids revisit neighbors unless marked in a visited set.'
      }
    },
    'l-35': {
      visual: '5-Point Project Defense:\n1. Problem -> 2. Architecture Diagram -> 3. DB Schema -> 4. Hardest Bug -> 5. Scaling Trade-offs',
      quiz2: {
        question: 'How does bottom-up iterative DP (a, b = b, a + b) improve on top-down @lru_cache for Climbing Stairs?',
        options: [
          'It reduces space complexity from O(N) memo table + call stack down to O(1) space',
          'It changes time complexity from O(N) to O(1)',
          'It avoids using integers',
          'It only works for n <= 5'
        ],
        correctIndex: 0,
        explanation: 'When each state depends only on the previous two states, keeping just two variables eliminates the O(N) cache array.'
      }
    }
  };

  LESSONS.forEach((lesson) => {
    const extra = LESSON_ENRICHMENTS[lesson.id];
    if (extra) {
      lesson.visual = extra.visual;
      lesson.quizzes = [lesson.quiz, extra.quiz2];
    } else if (lesson.quiz) {
      lesson.quizzes = [lesson.quiz];
    }
  });

  return { TOPIC_TAGS, PHASES, LESSONS, FLOW_STAGES, FLOW_SCENARIOS };
})();


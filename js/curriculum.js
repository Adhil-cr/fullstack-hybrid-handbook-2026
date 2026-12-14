/* =========================================================================
   Full-Stack Consistency Tracker (2026) — Lightweight Starter Checklist
   Theory lives in YouTube, W3Schools, and The Odin Project.
   This file provides a clean, trackable roadmap you can customize freely.
   ========================================================================= */

window.HANDBOOK_DATA = (function () {
  'use strict';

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

  return { PHASES, TOPICS };
})();

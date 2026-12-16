# JobAgent AI

An AI-powered job search and application platform designed to automate the job search process.

## Vision

Build an AI agent that independently finds relevant job opportunities, evaluates them against the user's profile, generates tailored applications and submits applications according to predefined rules.

## Core Features

- Automated job discovery across multiple platforms.
- AI-powered job matching.
- CV upload and profile management.
- Tailored CV and cover letter generation.
- Automated job applications.
- Application tracking.

## Technology Stack

- Next.js
- JavaScript
- Tailwind CSS
- shadcn/ui
- Firebase
- Ollama and external AI providers
- Playwright

## Development Roadmap

1. Foundation – Project setup and dashboard.
2. Job Discovery – Find and collect job listings.
3. AI Matching – Evaluate jobs and generate applications.
4. Application Automation – Automate application submissions.
5. Monitoring – Track applications and improve the process.



## structure

```
jobpilot-ai/
├── app/
│   ├── dashboard/
│   ├── jobs/
│   ├── applications/
│   ├── profile/
│   ├── settings/
│   └── api/
├── components/
│   ├── dashboard/
│   ├── jobs/
│   └── applications/
├── lib/
│   ├── firebase/
│   ├── ai/
│   ├── matching/
│   └── documents/
├── agents/
│   ├── discovery/
│   ├── extraction/
│   ├── evaluation/
│   ├── application/
│   └── tracking/
├── workers/
│   ├── job-scanner.js
│   └── application-worker.js
├── integrations/
│   ├── arbetsformedlingen/
│   ├── linkedin/
│   ├── indeed/
│   └── career-pages/
├── public/
└── package.json
```
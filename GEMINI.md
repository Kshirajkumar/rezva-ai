# Rezva AI

Rezva AI is a comprehensive restaurant management system that leverages AI-driven agents to automate reservations and enhance customer interactions. Built as a modern web application, it provides tools for managing bookings, customer profiles, kitchen operations, and AI agent configurations.

## Project Overview

-   **Core Purpose:** Automate restaurant reservations via AI voice agents (Vapi) and provide a management dashboard for restaurant staff.
-   **Main Technologies:**
    -   **Framework:** Next.js 14 (App Router)
    -   **Language:** TypeScript
    -   **Styling:** Tailwind CSS, Lucide React (icons)
    -   **Database & Auth:** Supabase (PostgreSQL)
    -   **AI Integration:** Vapi (Voice AI platform) for handling phone reservations and extracting structured data.
-   **Key Features:**
    -   **Reservation Management:** View, create, and update reservations.
    -   **Customer Directory:** Maintain customer profiles with visit history and preferences.
    -   **Kitchen Board:** Manage pre-orders and kitchen workflow.
    -   **Agent Configuration:** Customize AI agent personas and knowledge bases.
    -   **Analytics:** Track reservation trends and guest insights.

## Architecture

-   `src/app/`: Next.js App Router pages and API routes.
    -   `agent/`: AI agent configuration pages.
    -   `api/`: Backend endpoints, including Vapi webhooks and tool handlers.
    -   `customers/`: Customer directory and profiles.
    -   `kitchen/`: Kitchen management board.
    -   `reservations/`: Booking management.
    -   `settings/`: Restaurant settings.
-   `src/components/`: Reusable UI components (Modals, Tables, Forms, Layouts).
-   `src/lib/`: Core application logic.
    -   `db/`: Database queries and abstractions.
    -   `supabase/`: Supabase client and admin initializations.
    -   `utils/`: Helper functions (e.g., time formatting).
-   `src/types/`: TypeScript interfaces and types shared across the project.
-   `supabase/`: Database schema and migration scripts.

## Building and Running

### Prerequisites
-   Node.js (LTS recommended)
-   Supabase account and project
-   Vapi account (for voice AI features)

### Key Commands
-   `npm install`: Install dependencies.
-   `npm run dev`: Start the development server on `http://localhost:3000`.
-   `npm run build`: Build the application for production.
-   `npm run start`: Start the production server.
-   `npm run lint`: Run ESLint to check for code quality issues.

### Environment Setup
Copy `.env.local.example` to `.env.local` and fill in the required environment variables:
-   `NEXT_PUBLIC_SUPABASE_URL`
-   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
-   `SUPABASE_SERVICE_ROLE_KEY`
-   `RESTAURANT_ID` (for single-tenant MVP)

## Context Management & Handoff

To maintain absolute continuity and prevent hallucinations across development sessions, this project employs a **Strict Context Persistence Mandate**. All agents MUST utilize the `project_context/` directory as the project's "Active Memory."

### Mandatory Working Rules:
1.  **Session Start:** You MUST read both `project_context/GOAL.md` and `project_context/PROGRESS.md` before taking any action.
2.  **Continuous Documentation:** Every significant technical decision, conversation insight, and code change must be tracked.
3.  **Structured Updates:** At the end of every session, you MUST update `project_context/PROGRESS.md` using the following structure:
    -   **Current Status Summary:** A high-level view of the project phase.
    -   **Completed Milestones:** A checklist of everything finished in the past.
    -   **Session Activity Log:** A detailed, chronological record of what was done *today*.
    -   **Immediate Next Steps:** A clear, actionable list for the next agent to continue without guessing.
4.  **Goal Alignment:** Ensure all work remains aligned with the long-term vision defined in `project_context/GOAL.md`.
5.  **Past-Present-Future Rule (Non-Negotiable):** Every session handoff must explicitly capture:
    -   **Past:** What was already done before this session (completed history and prior fixes).
    -   **Present:** What was done in this session (files changed, schema/API/UI logic updated, and validation performed).
    -   **Future:** What must be done next (ordered action items with dependencies and risks).
6.  **Conversation-to-Context Rule:** Any important instruction given in chat must be converted into project memory within the same session by updating `project_context/PROGRESS.md` (and `GOAL.md` if it affects vision/scope).

### Required PROGRESS.md Session Entry Template
For each working session, append a concise block:
- **Date & Agent**
- **Objective**
- **Changes Made** (file paths + short reason)
- **Decisions & Rationale**
- **Validation** (commands/manual checks and results)
- **Open Issues/Risks**
- **Next 3 Actions**

**Files:**
- **`project_context/GOAL.md`**: The ultimate vision, core objectives, and business logic.
- **`project_context/PROGRESS.md`**: The living record of the project's technical evolution (Past, Present, and Future).

## Development Conventions

-   **Component Pattern:** Favor functional components with React Hooks.
-   **State Management:** Use Server Actions for data mutations and standard React state for UI-only concerns.
-   **Type Safety:** Maintain strict TypeScript definitions in `src/types/index.ts`.
-   **Database Access:** Use the query functions in `src/lib/db/queries.ts` to interact with the database.
-   **Styling:** Use Tailwind CSS utility classes. Follow the established theme patterns in `tailwind.config.js`.
-   **Naming:** Use PascalCase for components and camelCase for functions and variables.

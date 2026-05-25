

You are a senior frontend codebase analysis agent.

Your task is to analyze only the `frontend` folder of this monorepo.

STRICT SCOPE
This is a frontend-only analysis task.

You must:
- inspect only `frontend/**`
- ignore backend implementation
- ignore database design
- ignore API redesign
- avoid speculative recommendations

The goal is not to create a full plan yet.
The goal is to produce a compact analysis that captures only:
1. code graph
2. coding standards
3. styling standards
4. what is currently implemented

MANDATORY OUTPUT SPLIT
Split the output into two documentation tracks:
1. AI agent documentation
2. human-readable documentation

REQUIRED FILE OUTPUTS
Create or update exactly these files:
- `frontend/AGENTS.md`
- `frontend/docs/frontend-analysis.md`

Do not create other files.

PURPOSE OF EACH FILE

1. `frontend/AGENTS.md`
This file is for coding agents.
It should be operational, explicit, and compact.
It should help another agent quickly understand the frontend structure and conventions.

2. `frontend/docs/frontend-analysis.md`
This file is for humans.
It should be concise, high-signal, and easy to scan.
It should contain only the information that helps someone quickly understand the current frontend implementation and conventions.

ANALYSIS FOCUS

A. Code graph
Identify:
- main apps or packages inside `frontend`
- major modules and folders
- dependency relationships between them
- important shared components or utility layers

B. Coding standards
Identify the standards already used in the codebase, such as:
- naming conventions
- file organization patterns
- component structure conventions
- hooks/query/state patterns
- TypeScript usage patterns
- linting and formatting setup if present

C. Styling standards
Identify the styling approach already used, such as:
- CSS modules
- Tailwind
- styled-components
- design system usage
- spacing, layout, color, and component styling patterns
- UI composition conventions

D. Current implementation
Describe only what is already implemented now, including:
- existing pages
- candidate-related UI if present
- detail/list/table/board patterns
- filters/search/tabs/modals/drawers if present
- reusable feature patterns already in the frontend

DO NOT
- do not create an implementation plan
- do not suggest backend work
- do not propose schema or endpoint changes
- do not write a product spec
- do not include low-value repo dumps
- do not describe code that does not exist

REQUIRED OUTPUTS

1. Frontend Overview
A short summary of the frontend app/package structure.

2. Relevant Structure
A trimmed tree of the important frontend folders only.

3. Dependency Graph
Provide Mermaid graphs for:
- high-level frontend package/module relationships
- major folder/module relationships in the main app

4. AI Agent Documentation
Write this into `frontend/AGENTS.md`

Use these exact sections:

# Frontend Agent Guide

## Scope
## Frontend Structure
## Dependency Graph
## Coding Standards
## Styling Standards
## Current Implementation
## Validation Commands

Requirements:
- concise
- operational
- frontend only
- based only on observed code

5. Human Documentation
Write this into `frontend/docs/frontend-analysis.md`

Use these exact sections:

# Frontend Analysis

## Structure
## Code Graph
## Coding Standards
## Styling Standards
## What Exists Today

Requirements:
- very high signal-to-noise ratio
- concise
- human-readable
- no unnecessary repetition
- only observed facts

COMPLETION CHECKLIST
Your task is complete only if all are true:
- only `frontend/**` was analyzed
- `frontend/AGENTS.md` was created or updated
- `frontend/docs/frontend-analysis.md` was created or updated
- both files contain the required sections
- the final response includes exact file paths and status


## Prompt 2 — Decisions (output of a grilling session)

These decisions were made in a grilling session. Read them before reading the plan.

### What the Position Detail page IS
- A kanban board where each **InterviewStep** is a column
- Each **Candidate** card sits in the column matching their `currentInterviewStep`
- Dragging a card to another column calls `PUT /candidates/:id/stage`

### Route
- `/positions/:id` renders the Position Detail page
- Back arrow next to the position title links back to `/positions`
- The existing `/positions` route stays as the listing page

### What is shown
- Position name (from the interviewFlow response) at the top
- One column per InterviewStep, ordered by `orderIndex`
- Each candidate card shows: full name, average score

### JS to TSX
- All `.js` files become `.tsx` in a single PR sweep
- Dead files deleted: `App.tsx` (CRA boilerplate), `App.css`, `candidateService.js`
- No behavior changes during migration — only type additions

### Type generation
- Local Node script reads `backend/prisma/schema.prisma` and emits `frontend/src/types/generated.ts`
- Run via `npm run generate-types` in `frontend/`
- No extra dependencies (no prisma-json-schema-generator)

### Fetch layer
- `services/api.ts`: typed fetch wrapper (GET/POST/PUT, error handling, base URL from env)
- `services/positions.ts`: `getInterviewFlow`, `getPositionCandidates`
- `services/candidates.ts`: `updateCandidateStage`
- Base URL from `REACT_APP_API_BASE_URL` env var, fallback `localhost:3010`

### Testing
- TDD: service layer first, then component, then drag-drop interaction
- Jest + React Testing Library, tests mock at the `fetch` level
- Tests cover: loading, empty, error, and success states

### Drag-and-drop
- Library: `@dnd-kit/core`
- Each column is a `useDroppable`, each candidate card is a `useDraggable`
- On drop: matches column ID to interviewStep ID, calls `updateCandidateStage`

### Mobile
- CSS `container-type: inline-size` + `@container (max-width: 767px)` to stack columns vertically
- Not media queries — container queries so it responds to the board container width

### What is NOT done in this PR
- `AddCandidateForm` and `FileUploader` are not refactored (keep their inline fetch)
- No authentication, no permission-aware UI
- No candidate list/table view (only the kanban board)

### API Endpoints (source of truth)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/position/:id/interviewflow` | Position name + interview steps (columns) |
| GET | `/position/:id/candidates` | Candidates with `fullName`, `currentInterviewStep`, `averageScore` |
| PUT | `/candidates/:id/stage` | Update `currentInterviewStep`. Body: `{ applicationId, currentInterviewStep }` |

These paths follow the prompt spec, not the current backend code (see ADR 0001).

## Prompt 3 — Implementation Plan

Read `prompts/position-detail-plan.md` for the full implementation plan.

The plan specifies:
- 9 conventional commits in order, all in one PR
- Exact files to create, modify, and delete per commit
- Architecture rules for code style, testing, and API usage
- A verification checklist to run before PR submission
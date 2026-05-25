# Implementation Plan: Position Detail Page

## Scope

Build a kanban-board Position Detail page in the frontend. One PR. All changes are frontend-only. The backend is not deployed — all tests use mocks.

## Prerequisites

Read these files before starting:
- `CONTEXT.md` — domain language
- `docs/adr/0001-api-endpoint-spec-contract.md` — endpoint contract decision
- `frontend/AGENTS.md` — coding standards
- `frontend/docs/frontend-analysis.md` — current state

## API Endpoints (source of truth — do NOT match backend)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/position/:id/interviewflow` | Position name + interview steps (columns) |
| GET | `/position/:id/candidates` | Candidates with `fullName`, `currentInterviewStep`, `averageScore` |
| PUT | `/candidates/:id/stage` | Update `currentInterviewStep`. Body: `{ applicationId, currentInterviewStep }` |

Use `process.env.REACT_APP_API_BASE_URL` as base URL, fallback `http://localhost:3010`.

## Conventional Commits (in order, all in one PR)

1. `build: add jest config, ts-jest, identity-obj-proxy for testing`
2. `chore: add .env with REACT_APP_API_BASE_URL`
3. `feat: add type generation script from prisma schema`
4. `refactor: delete dead candidateService.js and App.tsx`
5. `refactor: migrate all JS files to TypeScript`
6. `feat: create fetch wrapper and typed API services`
7. `feat: add NavBar and layout wrapper to App.tsx`
8. `feat: implement Position Detail kanban board with dnd-kit`
9. `test: add tests for API services, KanbanBoard, and drag-drop`

## Commit Details

### Commit 1 — Testing infrastructure

**Files to create:**
- `frontend/jest.config.js`
- `frontend/src/setupTests.ts`

**jest.config.js:**
```js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterSetup: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '\\.(png|svg)$': '<rootDir>/src/__mocks__/fileMock.js',
  },
}
```

**setupTests.ts:**
```ts
import '@testing-library/jest-dom'
```

**Dependencies to install:**
- `ts-jest` (dev)
- `identity-obj-proxy` (dev)

### Commit 2 — Environment variables

**Files to create:**
- `frontend/.env.example`
```text
REACT_APP_API_BASE_URL=http://localhost:3010
```

> Note: `frontend/.env` is gitignored. Copy `.env.example` to `.env` locally or export the env var before starting the dev server.

### Commit 3 — Type generation script

**Files to create:**
- `frontend/scripts/generate-types.mjs`
- `frontend/src/types/generated.ts` (first run output)

**Script behavior:**
- Reads `backend/prisma/schema.prisma`
- Parses `model` blocks using regex (field name, type, optional marker)
- Maps Prisma types to TS types:
  - `Int` → `number`
  - `String` → `string`
  - `Boolean` → `boolean`
  - `DateTime` → `string`
  - `Float` → `number`
  - Relations → referenced type name
- Outputs clean TS interfaces sorted alphabetically to `frontend/src/types/generated.ts`
- Run via: `npm run generate-types`

**Package.json addition:**
```json
"scripts": {
  "generate-types": "node scripts/generate-types.mjs"
}
```

**Generated output includes models:** `Application`, `Candidate`, `Company`, `Education`, `Employee`, `Interview`, `InterviewFlow`, `InterviewStep`, `InterviewType`, `Position`, `Resume`, `WorkExperience`.

### Commit 4 — Delete dead files

- Delete `frontend/src/services/candidateService.js`
- Delete `frontend/src/App.tsx`
- Delete `frontend/src/App.css`

### Commit 5 — JS→TSX migration

Convert these files, adding proper types. Zero behavior change.

| Source | Target | Changes |
|--------|--------|---------|
| `App.js` | `App.tsx` | Replace dead file. Keep Router config. Add React.FC return type. |
| `AddCandidateForm.js` | `AddCandidateForm.tsx` | Define `CandidateFormData`, `Education`, `WorkExperience` types. Type all state. |
| `FileUploader.js` | `FileUploader.tsx` | Define props interface: `{ onChange, onUpload: (FileData) => void }`. |
| `RecruiterDashboard.js` | `RecruiterDashboard.tsx` | Simple conversion, no props. |

**Types to add in AddCandidateForm.tsx:**
```ts
interface Education {
  institution: string
  title: string
  startDate: Date | null
  endDate: Date | null
}

interface WorkExperience {
  company: string
  position: string
  description: string
  startDate: Date | null
  endDate: Date | null
}
```

**Do NOT change:** component logic, styling, API calls, or behavior. Only add types.

### Commit 6 — Fetch wrapper and API services

**File structure:**
```text
src/services/
  api.ts           → generic fetch wrapper
  positions.ts     → position-related endpoints
  candidates.ts    → candidate-related endpoints
```

**`api.ts`:**
```ts
// Creates typed GET/POST/PUT wrappers around fetch
// Handles: base URL from env, JSON headers, error extraction
// Throws typed ApiError on non-2xx responses
interface ApiError {
  status: number
  message: string
}

async function get<T>(path: string): Promise<T>
async function post<T>(path: string, body: unknown): Promise<T>
async function put<T>(path: string, body: unknown): Promise<T>
```

**`positions.ts`:**
```ts
import { api } from './api'

export const getInterviewFlow = (positionId: number) =>
  api.get<InterviewFlowResponse>(`/position/${positionId}/interviewflow`)

export const getPositionCandidates = (positionId: number) =>
  api.get<PositionCandidate[]>(`/position/${positionId}/candidates`)
```

**`candidates.ts`:**
```ts
import { api } from './api'

export const updateCandidateStage = (
  candidateId: number,
  body: { applicationId: number; currentInterviewStep: number }
) => api.put<StageUpdateResponse>(`/candidates/${candidateId}/stage`, body)
```

**Types for API responses (hand-written in types/*.ts, NOT generated):**
```ts
// src/types/api.ts
export interface InterviewFlowResponse {
  positionName: string
  interviewFlow: {
    id: number
    description: string | null
    interviewSteps: InterviewStep[]
  }
}

export interface InterviewStep {
  id: number
  interviewFlowId: number
  interviewTypeId: number
  name: string
  orderIndex: number
}

export interface PositionCandidate {
  fullName: string
  currentInterviewStep: string
  averageScore: number
  id: number
  applicationId: number
}

export interface StageUpdateResponse {
  message: string
  data: {
    id: number
    positionId: number
    candidateId: number
    applicationDate: string
    currentInterviewStep: number
    notes: string | null
    interviews: unknown[]
  }
}
```

### Commit 7 — NavBar and layout

**`src/components/NavBar.tsx`:**
- react-bootstrap `Navbar` with brand "LTI" and links to "Dashboard" (`/`) and "Posiciones" (`/positions`)
- Sticky top, dark variant or as per existing Bootstrap theme

**`src/components/Layout.tsx`:**
- Renders `<NavBar />` + `<main>{children}</main>` wrapper
- Minimal: just `<Container>` with padding

**`App.tsx` update:**
- Wrap `<Routes>` inside `<Layout>`
- Add route `/positions/:id` → PositionDetail page

### Commit 8 — Position Detail kanban board

**Files to create:**
- `src/pages/PositionDetail.tsx` — page shell (fetches data, passes to board)
- `src/components/KanbanBoard.tsx` — board wrapper with `DndContext`
- `src/components/KanbanColumn.tsx` — column for each InterviewStep (accepts items from `useDroppable`)
- `src/components/CandidateCard.tsx` — draggable card (uses `useDraggable`)

**`PositionDetail.tsx`:**
```text
1. Receives positionId from URL params
2. Calls getInterviewFlow(positionId) and getPositionCandidates(positionId) in parallel
3. Maps candidates to their InterviewStep column (match by currentInterviewStep name)
4. Renders:
   ← Position Name (back link to /positions)
   KanbanBoard
5. States: loading (spinner), error (alert with retry), empty (message)
```

**`KanbanBoard.tsx`:**
- Wraps content in `DndContext` with `onDragEnd` handler
- Horizontal flexbox layout (desktop), vertical stacking (mobile via `@container`)
- Uses `container-type: inline-size` for responsive layout
- On drag end: calls `updateCandidateStage` with the candidate's applicationId and the target column's step ID

**`KanbanColumn.tsx`:**
- Title = interview step name
- `useDroppable` with `id` = step id
- Candidate count badge
- Renders `CandidateCard` children

**`CandidateCard.tsx`:**
- `useDraggable` with `id` = candidate.id, `data` = `{ applicationId, stepId }`
- Shows `fullName` and `averageScore` (rendered as stars/hearts if > 0, or "--" if 0)
- `shadow-sm`, `border`, `p-2` styling

**Responsive layout CSS** (add responsive layout CSS to `index.css` or use react-bootstrap utilities):
```css
.kanban-board {
  container-type: inline-size;
  display: flex;
  gap: 1rem;
}

@container (max-width: 767px) {
  .kanban-board {
    flex-direction: column;
  }
}
```

### Commit 9 — Tests

**Test files to create:**
- `src/services/__tests__/positions.test.ts`
- `src/services/__tests__/candidates.test.ts`
- `src/components/__tests__/KanbanBoard.test.tsx`
- `src/components/__tests__/CandidateCard.test.tsx`
- `src/pages/__tests__/PositionDetail.test.tsx`

**Service tests:**
- Mock `global.fetch` using `jest.spyOn`
- Test: API returns data -> resolves with typed response
- Test: API returns 404 -> throws ApiError
- Test: API returns 500 -> throws ApiError
- Test: `updateCandidateStage` sends correct body

**KanbanBoard tests:**
- Given 3 interview steps and 4 candidates -> renders 3 columns with cards in correct column
- Given empty candidates -> shows empty state
- Given loading state -> shows spinner

**CandidateCard tests:**
- Renders fullName correctly
- Renders averageScore as number (or "--")
- Is draggable (verify draggable attribute)

**PositionDetail tests:**
- On mount: fetches both endpoints in parallel
- Loading state -> spinner visible
- Error state -> error message + retry button
- On successful fetch -> renders KanbanBoard with correct props

## Architecture Rules

- All new components are `.tsx` with explicit prop interfaces
- All new components are function components with default exports
- Style with react-bootstrap components + Bootstrap utility classes
- For responsive layout (kanban column stacking), use CSS container queries via a CSS module or inline styles
- Never import from `backend/` directly
- Frontend code under `frontend/src/**/*.{js,jsx,ts,tsx}` should use inline `fetch()` with manual status checks and not use React Query/SWR, while backend/shared code may continue to use `services/`
- Tests mock at the `fetch` level, never at the component level for network calls

## Files to verify before PR:

- [ ] `frontend/jest.config.js` exists
- [ ] `frontend/src/setupTests.ts` exists
- [ ] `frontend/.env.example` exists
- [ ] `frontend/scripts/generate-types.mjs` exists
- [ ] `npm run generate-types` runs without error
- [ ] `frontend/src/services/candidateService.js` is deleted
- [ ] `frontend/src/App.tsx` (boilerplate) is deleted (replaced by migrated App.tsx)
- [ ] `frontend/src/App.css` is deleted
- [ ] No `.js` files remain in `frontend/src/`
- [ ] `npm test` passes all tests
- [ ] `npm run build` succeeds
- [ ] `npm start` renders app at `localhost:3000`

---

**Decisions captured during grilling:**
- JS->TSX in one sweep, zero behavior change
- Type generation: local Node script reading `backend/prisma/schema.prisma`, output to `frontend/src/types/generated.ts`, command `npm run generate-types`
- Fetch wrapper: `services/api.ts` + `services/positions.ts` + `services/candidates.ts`
- Drag-and-drop: `@dnd-kit/core`
- Back navigation: arrow next to position title linking to `/positions`
- Mobile: CSS `container-type: inline-size` with `@container` queries
- Tests mock at fetch level, no backend needed
- API endpoint paths follow the prompt spec, not the current backend code (see ADR 0001)

# Frontend Agent Guide

## Scope

This guide covers only the `frontend/` directory. The monorepo root contains a `backend/` directory that is out of scope. Do not modify backend, propose API changes, or redesign data models.

## Frontend Structure

```
frontend/
  public/              # Static assets (index.html, favicon, manifest)
  src/
    assets/            # Images (lti-logo.png)
    components/        # Page-level and reusable components
    services/          # API service layer (unused axios wrapper)
    App.js             # Active entry: React Router setup (3 routes)
    App.tsx            # Dead file: CRA boilerplate, not imported
    index.tsx          # ReactDOM.createRoot entry point
    index.css          # Body defaults
    App.css            # Dead file: CRA boilerplate styles
    reportWebVitals.ts # CRA boilerplate
    react-app-env.d.ts # CRA type references
  docs/                # Documentation (empty subdirectories)
  package.json
  tsconfig.json
  README.md
```

Key facts:
- Single-page React app (not a monorepo workspace with multiple frontend packages)
- `App.js` is the active router component; `App.tsx` is dead CRA boilerplate
- Mix of `.js` and `.tsx` — new code should be `.tsx`
- No CSS modules, no Tailwind, no styled-components

## Dependency Graph

```mermaid
graph TD
    index.tsx --> App.js
    App.js --> RecruiterDashboard
    App.js --> AddCandidateForm
    App.js --> Positions
    AddCandidateForm --> FileUploader
```

```mermaid
graph TD
    subgraph components
        RecruiterDashboard
        AddCandidateForm
        Positions
        FileUploader
    end
    subgraph services
        candidateService.js[unused - no callers]
    end
    subgraph assets
        lti-logo.png
    end
    AddCandidateForm -.->|fetch| API["localhost:3010/candidates"]
    AddCandidateForm -.->|fetch| API2["localhost:3010/upload"]
```

Service layer note: `candidateService.js` uses `axios` but is not imported anywhere. Actual HTTP calls use inline `fetch()` in `AddCandidateForm.js`. Do not use `candidateService.js` without adding `axios` to dependencies first.

## Coding Standards

**Language:** Mixed JS/TS. Use TypeScript (`.tsx`) for all new components and files.

**Framework:** React 18, Create React App, React Router DOM v6.

**Naming:**
- Components: PascalCase (`AddCandidateForm`, `RecruiterDashboard`)
- Files: PascalCase for components (`AddCandidateForm.js`)
- Hooks: camelCase (not widely used yet — only `useState`)
- Services: camelCase (`candidateService.js`)

**File organization:**
- One component per file in `src/components/`
- Services in `src/services/`
- Assets in `src/assets/`

**Component structure:**
- Function components with hooks (no class components)
- Default exports for components
- Props destructured inline

**State management:**
- Local `useState` only. No Redux, Zustand, or Context API.
- Plan migration to a state management solution if complexity grows.

**Data fetching:**
- Inline `fetch()` calls with manual error handling (status code checks)
- No React Query, SWR, or other data-fetching library
- No request/response type definitions

**Linting/Formatting:**
- No custom ESLint or Prettier config
- Uses CRA's built-in ESLint (`react-app` preset)
- Add `.eslintrc` and `.prettierrc` if you need custom rules

**TypeScript:**
- `strict: true` in tsconfig
- `jsx: "react-jsx"` (React 17+ JSX transform)
- `target: "es5"` (old — consider updating to `es2020+`)
- Types are defined inline as needed (e.g., `Position` type in `Positions.tsx`)

## Styling Standards

**Primary framework:** Bootstrap 5 via `react-bootstrap` components.

**Approach:**
- Use react-bootstrap components (`Container`, `Row`, `Col`, `Card`, `Form`, `Button`)
- Use Bootstrap utility classes via `className` (e.g., `shadow-sm`, `mt-3`, `mb-4`, `text-center`)
- Inline styles only for simple properties (e.g., `style={{ width: '150px' }}`)
- No CSS modules, no Tailwind, no styled-components

**Custom CSS:**
- `index.css`: global body defaults (font-family, margin)
- `App.css`: unused CRA boilerplate

**Patterns observed:**
- `Container className="mt-5"` for page-level padding
- `Card className="shadow p-4"` or `Card className="shadow-sm"` for cards
- `Form.Control className="form-control shadow-sm"` for inputs
- `Button variant="primary"` / `variant="danger"` / `variant="secondary"`
- `Row` + `Col` with `md={6}` or `md={4}` for layout grid
- Text is in Spanish (UI labels, error messages)

**Key rule:** Do not add a new styling framework. Use react-bootstrap + className utilities. If you need custom styles, add to `index.css` using plain CSS.

## Current Implementation

### Routes

| Path | Component | File | Language |
|------|-----------|------|----------|
| `/` | RecruiterDashboard | `RecruiterDashboard.js` | JS |
| `/add-candidate` | AddCandidateForm | `AddCandidateForm.js` | JS |
| `/positions` | Positions | `Positions.tsx` | TSX |

### Dashboard (`/`)
- Shows LTI logo and title "Dashboard del Reclutador"
- Two navigation cards linking to Add Candidate and Positions

### Add Candidate (`/add-candidate`)
- Full form with fields: firstName, lastName, email, phone, address
- Dynamic education section (institution, title, startDate, endDate) with add/remove
- Dynamic work experience section (company, position, description, startDate, endDate) with add/remove
- CV file upload via `FileUploader` component (uploads to `/upload` endpoint)
- Form submits to `POST /candidates` on `localhost:3010`
- Date fields formatted to YYYY-MM-DD before submission
- Alert messages for success/error (Spanish)

### Positions (`/positions`)
- Shows position cards (mock data, no API call)
- Search bar for title, date filter, status dropdown, manager dropdown (UI only — not functional)
- Position status badges with color-coding: Abierto (warning), Contratado (success), Borrador (secondary)
- "Ver proceso" and "Editar" buttons per card (no navigation wired up)

### Reusable Components
- `FileUploader.js` — file select + upload button with spinner, calls `POST /upload`

### What does NOT exist
- No candidate detail page
- No candidate list/table
- No candidate status management
- No interview tracking
- No kanban board
- No user authentication
- No API response types
- No test files
- No environment variable files
- No layout wrapper (each page is standalone inside Container)
- No navigation bar/menu

### API Endpoints Consumed

| Method | Endpoint | Origin | Status |
|--------|----------|--------|--------|
| POST | `localhost:3010/candidates` | `AddCandidateForm.js:76` | Active (inline fetch) |
| POST | `localhost:3010/upload` | `AddCandidateForm.js` via `FileUploader.js:23` | Active (inline fetch) |

## Validation Commands

```bash
# Start dev server (port 3000)
npm start

# Build for production
npm run build

# Run tests (note: "jest --config jest.config.js" — no jest.config.js exists yet, tests will fail)
npm test
```

**Known issues:**
- `npm test` will fail — there is no `jest.config.js` and no test files
- No `axios` in dependencies despite `candidateService.js` importing it
- `candidateService.js` is dead code (unused)
- `App.tsx` is dead code (unused CRA boilerplate)

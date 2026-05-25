# Frontend Analysis

## Structure

Single-page React 18 app bootstrapped with Create React App. Located at `frontend/`.

```text
frontend/
├── public/              # index.html, favicon, manifest
├── src/
│   ├── assets/          # lti-logo.png
│   ├── components/      # 4 components
│   ├── services/        # 1 unused service file
│   ├── App.js           # Active: Router wrapper (3 routes)
│   ├── App.tsx          # Dead: CRA boilerplate
│   ├── index.tsx        # ReactDOM entry point
│   └── index.css        # Global body defaults
├── docs/                # Empty subdirectories
├── package.json
└── tsconfig.json
```

**Mixed JS/TS codebase.** Active app code is in `App.js` (JS), while `App.tsx` (TSX) is unused CRA boilerplate. Components are split: 3 in JS (`.js`), 1 in TSX (`.tsx`).

**No tests, no custom linting config, no environment variables file, no state management.**

## Code Graph

```mermaid
graph TD
    index.tsx --> App.js
    App.js -->|"/"| RecruiterDashboard
    App.js -->|"/add-candidate"| AddCandidateForm
    App.js -->|"/positions"| Positions
    AddCandidateForm --> FileUploader
    AddCandidateForm -.->|POST /candidates| API["localhost:3010"]
    FileUploader -.->|POST /upload| API2["localhost:3010/upload"]
```

**Component dependency:**
- `AddCandidateForm` → `FileUploader` (CV upload sub-component)
- `RecruiterDashboard` → no sub-components (standalone)
- `Positions` → no sub-components (standalone with mock data)

**Dead code:**
- `candidateService.js` — uses `axios` (not in dependencies), zero imports from any component
- `App.tsx` — CRA boilerplate, not imported by `index.tsx`
- `App.css` — CRA boilerplate, used only by dead `App.tsx`

**API surface consumed:**
- `POST localhost:3010/candidates` — create candidate (inline fetch in `AddCandidateForm.js`)
- `POST localhost:3010/upload` — upload CV file (inline fetch in `FileUploader.js`)

## Coding Standards

**What exists (observed):**

| Aspect | Practice |
|--------|----------|
| Language | Mixed JS/TS. No consistent choice. |
| Components | Function components with hooks, default exports |
| File naming | PascalCase for components |
| TypeScript config | `strict: true`, `target: es5`, `jsx: react-jsx` |
| State | Local `useState` only |
| Data fetching | Inline `fetch()` with manual status code handling |
| Routing | React Router DOM v6 with `BrowserRouter` + `Routes` + `Route` |
| Linting | CRA default (`react-app` preset), no custom config |
| Formatting | No Prettier config |

**What's missing:**
- Shared types/interfaces (only inline `Position` type in `Positions.tsx`)
- API response/request types
- Data-fetching library (React Query, SWR)
- State management (Redux, Context)
- Environment variable usage (API URL hardcoded)
- Layout wrapper component
- Navigation bar

## Styling Standards

**Framework:** Bootstrap 5 via `react-bootstrap` (v2.10.2).

**Pattern:**
- Components use `react-bootstrap` primitives: `Container`, `Row`, `Col`, `Card`, `Form`, `FormControl`, `Button`, `Alert`, `InputGroup`, `Spinner`
- Icons from `react-bootstrap-icons` (e.g., `Trash`)
- Date picker from `react-datepicker`
- Layout via Bootstrap grid: `Row` + `Col` with `md` breakpoints
- Visual refinement via Bootstrap utility classes in `className`: `shadow-sm`, `shadow`, `mt-3`, `mb-4`, `mt-5`, `p-4`, `text-center`, `btn-block`, `mr-2`
- Rare inline styles (e.g., `style={{ width: '150px' }}`)
- Custom CSS: minimal — only `index.css` (body defaults) and dead `App.css`
- Text is in Spanish

**Key point:** No CSS modules, no Tailwind, no styled-components. All styling is Bootstrap utility classes + react-bootstrap components.

## What Exists Today

### Pages (3 routes)

| Route | Component | Type | Key content |
|-------|-----------|------|-------------|
| `/` | `RecruiterDashboard.js` | Navigation hub | LTI logo, two nav cards → Add Candidate / Positions |
| `/add-candidate` | `AddCandidateForm.js` | Data entry form | Name, email, phone, address, dynamic education + work experience sections, CV upload |
| `/positions` | `Positions.tsx` | Browse positions | Mock position cards with search/filter UI (non-functional) |

### Components

**`AddCandidateForm.js`** (281 lines)
- Full candidate creation form with 4 static fields + 2 dynamic list sections
- Education: institution, title, start/end date — add/remove per row
- Work Experience: company, position, description, start/end date — add/remove per row
- CV upload via `FileUploader` sub-component
- Submit → `POST /candidates` with formatted dates
- Success/error alerts (Spanish)

**`FileUploader.js`** (70 lines)
- File input + "Subir Archivo" button
- Uploads to `POST /upload`, returns file path + type
- Shows loading spinner during upload

**`Positions.tsx`** (72 lines)
- Renders `Position` cards: title, manager, deadline, status badge
- Status badges: Abierto (warning), Contratado (success), Borrador (secondary)
- "Ver proceso" + "Editar" buttons (no navigation)
- Search input + date + status dropdown + manager dropdown (no filtering logic)

**`RecruiterDashboard.js`** (35 lines)
- LTI branding with logo
- Two `Card` navigation tiles linking to `/add-candidate` and `/positions`

### Feature gaps (explicitly absent)
- No candidate list, table, or kanban board
- No candidate detail/edit view
- No candidate status workflow
- No interview or evaluation tracking
- No authentication or authorization
- No navigation bar or common layout
- No search or filter logic (UI controls exist in Positions but are not wired)
- No loading states on page navigation
- No error boundaries
- No tests

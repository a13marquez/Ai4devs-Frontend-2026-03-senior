# AI4Devs Applicant Tracking System (ATS)

An ATS that manages candidates through hiring pipelines. Each **Position** has an **InterviewFlow** with ordered **InterviewSteps**; **Candidates** apply via an **Application** and progress through those steps.

## Language

**Candidate**:
A person applying for a position. Stores profile data (name, email, phone, address, education history, work history, CV).
_Avoid_: Applicant, job seeker, user

**Position**:
A job opening at a **Company**. Has a title, description, status (Draft/Abierto/Cerrado/Contratado), location, salary range, requirements, and an associated **InterviewFlow**.
_Avoid_: Job, opening, requisition, vacancy

**Application**:
Links a **Candidate** to a **Position**. Tracks the **currentInterviewStep** in the **InterviewFlow**, application date, and notes.

**InterviewFlow**:
The ordered sequence of **InterviewSteps** that define the hiring process for a **Position**. Each **Position** has exactly one **InterviewFlow**.

**InterviewStep**:
A single stage in the hiring pipeline (e.g., Initial Screening, Technical Interview, Manager Interview). Has a name, orderIndex, and belongs to an **InterviewFlow**.

**Interview**:
A recorded interview event for an **Application** at a specific **InterviewStep**. Stores date, score, result, notes, and the **Employee** who conducted it.

**Company**:
The organization hiring. Has a name, **Employees**, and **Positions**.

**Employee**:
A person working at a **Company**. Has a name, email, role, and can conduct **Interviews**.

**Resume**:
A CV file uploaded for a **Candidate**. Stores file path, type, and upload date.

## Relationships

- A **Company** has many **Employees** and many **Positions**
- A **Position** belongs to a **Company** and has exactly one **InterviewFlow**
- An **InterviewFlow** has many ordered **InterviewSteps**
- A **Candidate** can have many **Applications** (for different **Positions**)
- An **Application** links one **Candidate** to one **Position** and has one **currentInterviewStep**
- An **Application** can have many **Interviews** (one per step)
- An **Interview** is conducted by an **Employee** at a specific **InterviewStep**

## Example dialogue

> **Dev:** "When we drag a candidate card from 'Technical Interview' to 'Manager Interview' on the Position Detail page, which entity is being updated?"
> **Domain expert:** "The **Application** — specifically its `currentInterviewStep` field changes to the **InterviewStep** ID for Manager Interview."
> **Dev:** "And the **Interview** records are immutable history — we append a new one when a step completes?"
> **Domain expert:** "Correct. The **Interview** entry with the score and notes stays linked to the original step. Only the **Application's** pointer moves."

## Flagged ambiguities

- "Stage" is used interchangeably with **InterviewStep** in the API (`/candidates/:id/stage` endpoint). These are the same concept.
- "step" in the frontend `Positions.tsx` mock data uses localized statuses ("Abierto", "Contratado", "Borrador") which map to the **Position.status** field, not to **InterviewStep**.
- The frontend `AddCandidateForm` submits to `/candidates` but does not create an **Application** — this is a placeholder submission flow that doesn't link the candidate to a position yet.

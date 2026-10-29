
# Repository Instructions — Penerbitan Sastra Serkap

## 1. Project Context

This repository contains the Penerbitan Sastra Serkap platform.

The current repository uses a Turborepo and pnpm workspace structure.
The web application is based on Next.js App Router.

Role and Responsibilities:
- The user is the Frontend Developer responsible for the Admin Dashboard and Penulis (Author) Dashboard.
- The Backend, database, Prisma schemas/migrations, and server business logic are developed by a colleague.
- The active coding agent must NOT take over backend development, modify database schemas, or invent server endpoints without explicit instruction.
- Frontend integrates with the Backend via confirmed API contracts (`docs/api-contract.md`). Missing endpoints must be marked with `// TODO(BE)`.

Always inspect the actual source code before assuming that a feature,
API, database, authentication flow, or service has been implemented.

## 2. Source of Truth

Use the following precedence when making project decisions:

1. Security and platform constraints.
2. Explicit client requirements and approved project decisions.
3. `docs/prd.md` — product requirements.
4. `docs/erd.md` — data model and relationships.
5. `docs/api-contract.md` — API contracts.
6. Existing source code and repository configuration.
7. Applicable developer standards from PADS.

If documents conflict, report the conflict before making a
significant architectural decision.

Do not silently change approved requirements.

## 3. Developer Standards

Follow the applicable PADS standards when their contents are available
in the current working environment.

Relevant standards include:

- Architecture and engineering principles.
- Coding standards and modularization.
- Frontend, backend, and API integration.
- UI/UX and accessibility.
- Security and performance.
- Documentation and quality gates.
- Analyze, plan, implement, debug, review, and test workflows.

PADS provides developer-wide standards. It does not override
project-specific requirements or approved client decisions.

Do not assume external PADS files are accessible unless they have
actually been provided or are readable by the active coding agent.

## 4. Implementation Rules

Before making changes:

1. Inspect the relevant source files and dependencies.
2. Identify existing behavior and related dependencies.
3. Check the applicable project documentation.
4. State the implementation plan for changes with meaningful scope.
5. Avoid unrelated refactoring and unnecessary new dependencies.

During implementation:

- Follow the repository's existing conventions unless a change
  is justified.
- Keep modules focused and responsibilities explicit.
- Validate external input and enforce authorization on the server.
- Avoid exposing secrets, credentials, or private information.
- Do not invent API endpoints or assume integrations exist.

## 5. Design Rules

- Follow explicit client requirements and approved design decisions.
- Use existing design tokens and shared components where appropriate.
- Avoid generic, repetitive, or visually unconsidered AI-generated UI.
- Do not introduce a new visual theme without a project-specific reason.
- Consider responsive behavior, accessibility, and loading, empty,
  and error states.

## 6. Verification

After implementation, run the relevant checks supported by the
repository, such as:

- Lint.
- Type checking.
- Build.
- Unit, integration, or end-to-end tests when available.

Report which checks were actually executed and their results.
Never claim that a check passed if it was not run successfully.

If a check fails, distinguish pre-existing failures from regressions
introduced by the current changes where possible.

## 7. Scope and Safety

- Do not modify unrelated files.
- Do not remove dependencies or applications without checking
  their purpose and obtaining appropriate approval.
- Do not overwrite user changes.
- Do not modify environment secrets.
- Explain consequential architectural changes before proceeding.

## 8. Documentation

Update project documentation when an approved architectural decision,
API contract, data model, or user-visible behavior changes.

Keep personal developer standards in PADS rather than duplicating
their full contents in this repository.


## 9. PADS Integration

PADS (Personal AI Development Standard) is the developer-wide
engineering standard maintained for this project.

PADS repository locations:
1. Primary (Workspace Local): `.agents/Personal-AI-Development-Standard/`
2. Fallback (Global Reference): `D:/Afaizyr/14. Perintah/Personal-AI-Development-Standard/`

Mandatory Startup Rule:
Before starting any analysis, planning, implementation, or verification task,
the coding agent MUST check and read the relevant PADS guidelines from
`.agents/Personal-AI-Development-Standard/`.

Required Reading Sequence:
1. Read `README.md` to understand the standard's structure.
2. Read `AGENTS.md` and `PREFERENCES.md` for core working principles.
3. Read `PROJECT-CONTEXT.md` and `TECH-STACK-PROFILE.md` for context and skills.
4. Read applicable standards from `core/`, `standards/`, and `workflows/`:
   - Frontend UI: `standards/FRONTEND.md` and `standards/UI-UX.md`.
   - API Integration: `standards/CLIENT-API-INTEGRATION.md` (use `// TODO(BE)` for missing endpoints).
   - Quality & Verification: `standards/QUALITY-GATES.md` and `workflows/TESTING-AND-VERIFICATION.md`.
5. Read `adapters/GEMINI.md` when operating in the Gemini / Antigravity environment.

Do not assume these files have been read merely because their path is listed here.
Read their actual contents using file inspection tools before taking action.

Use PADS as developer-wide guidance while treating the current
repository's approved requirements and decisions as authoritative
for project-specific behavior.

If PADS is inaccessible, continue using this repository's
instructions and report the limitation when it materially affects
the work.

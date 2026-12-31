# Phase 1 architecture

## Purpose

Phase 1 establishes the headquarters interface and a local demonstration runtime. Later phases add persistence, authentication, and connected intelligence without replacing the module structure.

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Browser local storage for demonstration records
- A server health route at `/api/health`

## Runtime

The application starts in demonstration mode.

1. The interface loads seeded demonstration records, or restores the records already saved on this device.
2. `/api/health` reports the actual local service status. The core shows Offline only when that check fails.
3. The command interpreter reads local records and either opens a module, prepares a form, or reports that a capability is unavailable.
4. Mutations write to local storage and the activity or audit log.

No API key is read by the browser. Provider names on personnel profiles are preferences only.

## Modules

| Route | Module | Phase 1 behavior |
| --- | --- | --- |
| `/` | Core | Greeting, intelligence core, briefing, metrics |
| `/empire` | Empire | Create, edit, archive business workspaces |
| `/personnel` | Personnel | Create and configure inactive profiles |
| `/missions` | Missions | Kanban and status changes |
| `/authorization` | Authorization | Approve, reject, request revision, emergency stop |
| `/intelligence` | Intelligence | Local analytics, labeled recommendations |
| `/communications` | Communications | Filter local messages; sending unavailable |
| `/automation` | Automation | Inactive workflow records |
| `/development` | Development | Record application ideas |
| `/treasury` | Treasury | Manual revenue and expense entries |
| `/vault` | Vault | Search and store local documents |
| `/systems` | Systems | Settings, status, export, reset |

## Data model

Records carry an `origin` of `demonstration` or `local`. Demonstration records are seeded. Local records are created by the executive during testing.

PostgreSQL-compatible models for Phase 2 should preserve these entities:

- businesses
- departments
- role templates
- personnel profiles
- missions
- authorization requests
- audit entries
- transactions
- vault documents
- communications
- automations
- development projects

## Intelligence core states

The core reports only states the interface can verify:

- Standby when idle and online
- Listening only while the microphone recognizer is active
- Processing only while a command is being interpreted
- Speaking only while speech synthesis is active
- Executing only while a local execution flag is set
- Authorization required when pending requests exist and no higher-priority state is active
- Critical alert when emergency stop is engaged or a critical alert exists
- Offline when the status service cannot be reached

## Extension points

- `src/lib/commands.ts` can later call a server-side AI provider after authorization and cost controls exist.
- `src/app/api/health/route.ts` can later report connected providers without exposing secrets.
- Local storage can be replaced by Supabase once authentication and row-level isolation are in place.

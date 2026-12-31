"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { DEFAULT_DEPARTMENTS, DEFAULT_ROLES } from "./departments";
import { createDemoState } from "./demo";
import { nowIso, titleCaseStatus, uid } from "./format";
import type {
  AuthorizationRequest,
  AuthorizationStatus,
  Business,
  CoreState,
  Department,
  DevelopmentProject,
  Mission,
  MissionPriority,
  MissionStatus,
  Personnel,
  Settings,
  SovereignState,
  SystemSnapshot,
  Transaction,
  VaultDocument,
} from "./types";

const STORAGE_KEY = "sovereign.demo.v1";

type Action =
  | { type: "hydrate"; state: SovereignState }
  | { type: "reset" }
  | { type: "settings"; patch: Partial<Settings> }
  | { type: "activity"; module: SovereignState["activity"][number]["module"]; message: string }
  | { type: "conversation"; role: "executive" | "sovereign"; text: string }
  | { type: "business.upsert"; business: Business }
  | { type: "business.archive"; id: string }
  | { type: "personnel.upsert"; person: Personnel }
  | { type: "personnel.status"; id: string; status: Personnel["status"] }
  | { type: "mission.upsert"; mission: Mission }
  | { type: "mission.status"; id: string; status: MissionStatus }
  | { type: "authorization.decide"; id: string; status: AuthorizationStatus; note: string }
  | { type: "authorization.add"; request: AuthorizationRequest }
  | { type: "emergency"; engaged: boolean }
  | { type: "department.add"; department: Department }
  | { type: "transaction.add"; transaction: Transaction }
  | { type: "document.add"; document: VaultDocument }
  | { type: "project.add"; project: DevelopmentProject };

function persistable(state: SovereignState): SovereignState {
  return { ...state, hydrated: true };
}

function withActivity(state: SovereignState, module: SovereignState["activity"][number]["module"], message: string): SovereignState {
  return {
    ...state,
    activity: [{ id: uid("act"), at: nowIso(), module, message }, ...state.activity].slice(0, 40),
  };
}

function reducer(state: SovereignState, action: Action): SovereignState {
  switch (action.type) {
    case "hydrate":
      return { ...action.state, hydrated: true };
    case "reset":
      return { ...createDemoState(), hydrated: true };
    case "settings":
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case "activity":
      return withActivity(state, action.module, action.message);
    case "conversation":
      return {
        ...state,
        conversation: [...state.conversation, { id: uid("turn"), role: action.role, text: action.text, at: nowIso() }].slice(-80),
      };
    case "business.upsert": {
      const exists = state.businesses.some((business) => business.id === action.business.id);
      const businesses = exists
        ? state.businesses.map((business) => (business.id === action.business.id ? action.business : business))
        : [action.business, ...state.businesses];
      return withActivity({ ...state, businesses }, "empire", `${exists ? "Updated" : "Created"} business ${action.business.name}.`);
    }
    case "business.archive":
      return withActivity(
        {
          ...state,
          businesses: state.businesses.map((business) =>
            business.id === action.id ? { ...business, status: "archived", updatedAt: nowIso() } : business,
          ),
        },
        "empire",
        "Archived a business workspace.",
      );
    case "personnel.upsert": {
      const person = { ...action.person, operational: false };
      const exists = state.personnel.some((item) => item.id === person.id);
      const personnel = exists ? state.personnel.map((item) => (item.id === person.id ? person : item)) : [person, ...state.personnel];
      return withActivity({ ...state, personnel }, "personnel", `${exists ? "Updated" : "Created"} personnel profile ${person.name}. Profile is not an operational agent.`);
    }
    case "personnel.status":
      return withActivity(
        {
          ...state,
          personnel: state.personnel.map((person) =>
            person.id === action.id ? { ...person, status: action.status, updatedAt: nowIso() } : person,
          ),
        },
        "personnel",
        `Personnel status set to ${action.status}.`,
      );
    case "mission.upsert": {
      const exists = state.missions.some((mission) => mission.id === action.mission.id);
      const missions = exists
        ? state.missions.map((mission) => (mission.id === action.mission.id ? action.mission : mission))
        : [action.mission, ...state.missions];
      return withActivity({ ...state, missions }, "missions", `${exists ? "Updated" : "Created"} mission ${action.mission.title}.`);
    }
    case "mission.status":
      return withActivity(
        {
          ...state,
          missions: state.missions.map((mission) =>
            mission.id === action.id
              ? {
                  ...mission,
                  status: action.status,
                  progress: action.status === "completed" ? 100 : mission.progress,
                  updatedAt: nowIso(),
                  log: [...mission.log, `Status set to ${titleCaseStatus(action.status)}.`],
                }
              : mission,
          ),
        },
        "missions",
        `Mission status set to ${action.status}.`,
      );
    case "authorization.decide": {
      const authorizations = state.authorizations.map((item) =>
        item.id === action.id
          ? { ...item, status: action.status, decisionNote: action.note, decidedAt: nowIso() }
          : item,
      );
      const decided = authorizations.find((item) => item.id === action.id);
      return withActivity(
        {
          ...state,
          authorizations,
          audit: [
            {
              id: uid("aud"),
              at: nowIso(),
              actor: state.settings.displayName,
              action: `authorization.${action.status}`,
              detail: `${decided?.title ?? action.id}.${action.note.trim() ? ` Note: ${action.note.trim()}.` : ""} External action was not performed.`,
            },
            ...state.audit,
          ],
        },
        "authorization",
        `Authorization ${action.status.replaceAll("_", " ")}. No external action was performed.`,
      );
    }
    case "authorization.add":
      return withActivity({ ...state, authorizations: [action.request, ...state.authorizations] }, "authorization", `Authorization requested: ${action.request.title}.`);
    case "emergency": {
      const missions = action.engaged
        ? state.missions.map((mission) =>
            ["in_progress", "assigned", "scheduled"].includes(mission.status)
              ? { ...mission, status: "suspended" as const, updatedAt: nowIso(), log: [...mission.log, "Suspended by emergency stop."] }
              : mission,
          )
        : state.missions;
      return withActivity(
        {
          ...state,
          emergencyStop: action.engaged,
          missions,
          audit: [
            {
              id: uid("aud"),
              at: nowIso(),
              actor: state.settings.displayName,
              action: action.engaged ? "emergency_stop.engaged" : "emergency_stop.released",
              detail: action.engaged
                ? "Local missions that were active were suspended. No external agent execution was connected."
                : "Emergency stop released. Suspended missions remain suspended until reviewed.",
            },
            ...state.audit,
          ],
        },
        "authorization",
        action.engaged ? "Emergency stop engaged." : "Emergency stop released.",
      );
    }
    case "department.add":
      return withActivity({ ...state, departments: [...state.departments, action.department] }, "systems", `Department ${action.department.name} added.`);
    case "transaction.add": {
      const businesses = state.businesses.map((business) => {
        if (business.id !== action.transaction.businessId) return business;
        return {
          ...business,
          revenue: business.revenue + (action.transaction.kind === "revenue" ? action.transaction.amount : 0),
          expenses: business.expenses + (action.transaction.kind === "expense" ? action.transaction.amount : 0),
          updatedAt: nowIso(),
        };
      });
      return withActivity({ ...state, businesses, transactions: [action.transaction, ...state.transactions] }, "treasury", `Recorded a local ${action.transaction.kind} entry.`);
    }
    case "document.add":
      return withActivity({ ...state, documents: [action.document, ...state.documents] }, "vault", `Stored document ${action.document.title}.`);
    case "project.add":
      return withActivity({ ...state, projects: [action.project, ...state.projects] }, "development", `Recorded development idea ${action.project.name}.`);
    default:
      return state;
  }
}

interface StoreValue {
  state: SovereignState;
  dispatch: React.Dispatch<Action>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function SovereignProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createDemoState);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SovereignState;
        if (parsed?.version === 1 && Array.isArray(parsed.businesses)) {
          dispatch({
            type: "hydrate",
            state: {
              ...createDemoState(),
              ...parsed,
              departments: parsed.departments?.length ? parsed.departments : DEFAULT_DEPARTMENTS,
              roles: parsed.roles?.length ? parsed.roles : DEFAULT_ROLES,
            },
          });
          return;
        }
      }
    } catch {
      // Demonstration mode continues with seeded records if local storage is unreadable.
    }
    dispatch({ type: "hydrate", state: createDemoState() });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable(state)));
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useSovereign() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Sovereign store is unavailable.");
  return value;
}

export function deriveCoreState(input: {
  online: boolean;
  listening: boolean;
  processing: boolean;
  speaking: boolean;
  executing: boolean;
  emergencyStop: boolean;
  pendingAuthorizations: number;
  criticalAlerts: number;
}): CoreState {
  if (!input.online) return "offline";
  if (input.emergencyStop || input.criticalAlerts > 0) return "critical_alert";
  if (input.listening) return "listening";
  if (input.speaking) return "speaking";
  if (input.processing) return "processing";
  if (input.executing) return "executing";
  if (input.pendingAuthorizations > 0) return "authorization_required";
  return "standby";
}

export const disconnectedSnapshot: SystemSnapshot = {
  mode: "demonstration",
  online: false,
  health: "unreachable",
  checkedAt: null,
  providersConnected: [],
  agentsOperational: 0,
  database: "local-demonstration",
  authentication: "not-enforced",
};

export type { MissionPriority };

export type RecordOrigin = "demonstration" | "local";

export type BusinessStatus = "active" | "archived";

export type PersonnelStatus =
  | "available"
  | "working"
  | "listening"
  | "processing"
  | "scheduled"
  | "awaiting_authorization"
  | "offline"
  | "suspended"
  | "error";

export type MissionPriority = "routine" | "important" | "high" | "critical";

export type MissionStatus =
  | "draft"
  | "assigned"
  | "scheduled"
  | "in_progress"
  | "awaiting_authorization"
  | "completed"
  | "failed"
  | "suspended"
  | "cancelled";

export type AuthorizationStatus = "pending" | "approved" | "rejected" | "revision_requested";

export type AuthorizationAction =
  | "spend"
  | "purchase"
  | "agreement"
  | "external_communication"
  | "publish"
  | "deploy"
  | "activate_paid_api"
  | "financial_change"
  | "delete"
  | "share_confidential"
  | "restricted_customer_access"
  | "permission_change"
  | "connect_account";

export type CoreState =
  | "standby"
  | "listening"
  | "processing"
  | "speaking"
  | "executing"
  | "authorization_required"
  | "critical_alert"
  | "offline";

export type ModuleId =
  | "core"
  | "empire"
  | "personnel"
  | "missions"
  | "systems"
  | "intelligence"
  | "communications"
  | "authorization"
  | "automation"
  | "development"
  | "treasury"
  | "vault";

export interface Business {
  id: string;
  name: string;
  description: string;
  status: BusinessStatus;
  goals: string[];
  departmentIds: string[];
  products: string[];
  logoMark: string;
  revenue: number;
  expenses: number;
  origin: RecordOrigin;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  custom: boolean;
}

export interface RoleTemplate {
  id: string;
  departmentId: string;
  title: string;
  responsibilities: string[];
}

export interface Personnel {
  id: string;
  name: string;
  title: string;
  departmentId: string;
  businessId: string | null;
  status: PersonnelStatus;
  operational: boolean;
  personality: string;
  instructions: string;
  responsibilities: string[];
  provider: string;
  permissions: string[];
  tools: string[];
  spendingLimit: number;
  approvalRequired: boolean;
  monthlyCost: number;
  currentMissionId: string | null;
  origin: RecordOrigin;
  createdAt: string;
  updatedAt: string;
}

export interface Mission {
  id: string;
  title: string;
  summary: string;
  businessId: string | null;
  assigneeId: string | null;
  priority: MissionPriority;
  status: MissionStatus;
  deadline: string | null;
  progress: number;
  origin: RecordOrigin;
  createdAt: string;
  updatedAt: string;
  log: string[];
}

export interface AuthorizationRequest {
  id: string;
  requesterId: string | null;
  requesterName: string;
  businessId: string | null;
  action: AuthorizationAction;
  title: string;
  reason: string;
  estimatedCost: number;
  risks: string;
  expectedOutcome: string;
  status: AuthorizationStatus;
  decisionNote: string;
  decidedAt: string | null;
  origin: RecordOrigin;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface Transaction {
  id: string;
  businessId: string;
  kind: "revenue" | "expense";
  label: string;
  amount: number;
  date: string;
  origin: RecordOrigin;
}

export interface VaultDocument {
  id: string;
  businessId: string | null;
  title: string;
  category: string;
  tags: string[];
  body: string;
  version: number;
  origin: RecordOrigin;
  updatedAt: string;
}

export interface Communication {
  id: string;
  businessId: string | null;
  departmentId: string | null;
  personnelId: string | null;
  type: "internal" | "briefing" | "report" | "notification" | "customer";
  priority: MissionPriority;
  subject: string;
  body: string;
  external: boolean;
  origin: RecordOrigin;
  createdAt: string;
}

export interface Automation {
  id: string;
  name: string;
  trigger: string;
  action: string;
  status: "draft" | "paused" | "inactive";
  connected: boolean;
  origin: RecordOrigin;
}

export interface DevelopmentProject {
  id: string;
  name: string;
  kind: string;
  businessId: string | null;
  status: "idea" | "planning" | "awaiting_authorization";
  summary: string;
  origin: RecordOrigin;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  at: string;
  module: ModuleId;
  message: string;
}

export interface ConversationTurn {
  id: string;
  role: "executive" | "sovereign";
  text: string;
  at: string;
}

export interface AlertItem {
  id: string;
  severity: "critical" | "watch";
  title: string;
  detail: string;
  origin: RecordOrigin;
}

export interface Settings {
  displayName: string;
  addressAs: "Sir" | "Mr. Flannigan";
  skipStartup: boolean;
  reducedMotion: boolean;
  soundEnabled: boolean;
  speechRate: number;
  speakReplies: boolean;
  demoBannerDismissed: boolean;
}

export interface SystemSnapshot {
  mode: "demonstration";
  online: boolean;
  health: "ok" | "degraded" | "unreachable";
  checkedAt: string | null;
  providersConnected: string[];
  agentsOperational: number;
  database: "local-demonstration";
  authentication: "not-enforced";
}

export interface SovereignState {
  version: 1;
  businesses: Business[];
  departments: Department[];
  roles: RoleTemplate[];
  personnel: Personnel[];
  missions: Mission[];
  authorizations: AuthorizationRequest[];
  audit: AuditEntry[];
  transactions: Transaction[];
  documents: VaultDocument[];
  communications: Communication[];
  automations: Automation[];
  projects: DevelopmentProject[];
  activity: ActivityItem[];
  conversation: ConversationTurn[];
  alerts: AlertItem[];
  settings: Settings;
  emergencyStop: boolean;
  hydrated: boolean;
}

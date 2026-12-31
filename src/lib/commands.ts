import { greetingForHour, money } from "./format";
import type { ModuleId, SovereignState } from "./types";

export interface CommandContext {
  state: SovereignState;
  hour: number;
  online: boolean;
}

export interface CommandResult {
  reply: string;
  navigate?: string;
  intent: string;
  executed: string[];
  unavailable: string[];
}

const MODULE_PATHS: Record<string, string> = {
  core: "/",
  empire: "/empire",
  businesses: "/empire",
  personnel: "/personnel",
  missions: "/missions",
  systems: "/systems",
  intelligence: "/intelligence",
  communications: "/communications",
  authorization: "/authorization",
  authorizations: "/authorization",
  automation: "/automation",
  development: "/development",
  treasury: "/treasury",
  vault: "/vault",
};

function address(state: SovereignState): string {
  return state.settings.addressAs;
}

function activeBusinesses(state: SovereignState) {
  return state.businesses.filter((business) => business.status === "active");
}

function totals(state: SovereignState) {
  const businesses = activeBusinesses(state);
  const revenue = businesses.reduce((sum, business) => sum + business.revenue, 0);
  const expenses = businesses.reduce((sum, business) => sum + business.expenses, 0);
  return { businesses, revenue, expenses, profit: revenue - expenses };
}

function pendingAuth(state: SovereignState) {
  return state.authorizations.filter((item) => item.status === "pending");
}

function activeMissions(state: SovereignState) {
  return state.missions.filter((mission) => !["completed", "cancelled"].includes(mission.status));
}

function includesAny(text: string, phrases: string[]): boolean {
  return phrases.some((phrase) => text.includes(phrase));
}

export function interpretCommand(raw: string, context: CommandContext): CommandResult {
  const text = raw.trim().toLowerCase().replace(/^sovereign[,:]?\s*/i, "");
  const { state, hour, online } = context;
  const sir = address(state);
  const demoNote = "These figures come from local demonstration records, not connected accounts.";

  if (!text) {
    return {
      intent: "empty",
      reply: `${sir}, I did not receive a command.`,
      executed: [],
      unavailable: [],
    };
  }

  if (!online) {
    return {
      intent: "offline",
      reply: `${sir}, the headquarters interface cannot reach its local status service. I will not report an operational state until that check succeeds.`,
      executed: [],
      unavailable: ["status-service"],
    };
  }

  if (includesAny(text, ["morning briefing", "daily briefing", "give me my briefing", "executive briefing", "what requires my attention"])) {
    const { businesses, revenue, expenses, profit } = totals(state);
    const greeting = greetingForHour(hour);
    const pending = pendingAuth(state);
    const missions = activeMissions(state);
    const reply = [
      `${greeting}, ${sir}.`,
      `Demonstration briefing: ${businesses.length} active businesses, ${state.personnel.length} personnel profiles, ${missions.length} open missions, and ${pending.length} pending authorizations.`,
      `Entered revenue ${money(revenue)}, expenses ${money(expenses)}, net ${money(profit)}.`,
      state.emergencyStop ? "Emergency stop is engaged. Local mission changes that imply execution are suspended." : "Emergency stop is not engaged.",
      "No AI provider, mailbox, calendar, or financial account is connected. I have not performed any external action.",
      demoNote,
    ].join(" ");
    return { intent: "briefing", reply, navigate: "/", executed: ["local-briefing"], unavailable: ["ai-provider", "external-accounts"] };
  }

  if (includesAny(text, ["status of my entire business empire", "empire status", "report the status", "business empire"])) {
    const lines = activeBusinesses(state).map((business) => {
      const profit = business.revenue - business.expenses;
      return `${business.name}: revenue ${money(business.revenue)}, expenses ${money(business.expenses)}, net ${money(profit)}.`;
    });
    return {
      intent: "empire-status",
      reply: `${sir}, ${lines.join(" ")} ${demoNote} I opened the Empire module.`,
      navigate: "/empire",
      executed: ["local-summary"],
      unavailable: [],
    };
  }

  if (includesAny(text, ["revenue", "expenses", "profit", "analyze my revenue"])) {
    const { revenue, expenses, profit } = totals(state);
    return {
      intent: "treasury",
      reply: `${sir}, entered demonstration totals are revenue ${money(revenue)}, expenses ${money(expenses)}, and net ${money(profit)}. No bank or payment integration is connected, and I have not changed any financial record. ${demoNote}`,
      navigate: "/treasury",
      executed: ["local-summary"],
      unavailable: ["financial-accounts"],
    };
  }

  if (includesAny(text, ["outstanding authorization", "show me outstanding", "pending authorization", "approvals"])) {
    const pending = pendingAuth(state);
    const titles = pending.map((item) => item.title).join("; ") || "none";
    return {
      intent: "authorizations",
      reply: `${sir}, ${pending.length} authorization request${pending.length === 1 ? "" : "s"} await your decision: ${titles}. Approval records your decision. It does not perform the requested external action while integrations are disconnected.`,
      navigate: "/authorization",
      executed: ["local-summary"],
      unavailable: [],
    };
  }

  if (includesAny(text, ["ai personnel", "personnel report", "report on my ai"])) {
    return {
      intent: "personnel",
      reply: `${sir}, ${state.personnel.length} personnel profiles are on file. ${state.personnel.filter((person) => person.operational).length} are operational agents. The remainder are inactive profiles and are not connected to an AI model.`,
      navigate: "/personnel",
      executed: ["local-summary"],
      unavailable: ["ai-agents"],
    };
  }

  if (includesAny(text, ["suspend all active missions", "suspend missions", "emergency stop", "halt operations"])) {
    return {
      intent: "suspend-request",
      reply: `${sir}, suspending missions is a sensitive control. I have opened Authorization and will not suspend anything until you confirm the emergency stop on that screen. No external agent execution is currently connected, so there is no remote action already in flight.`,
      navigate: "/authorization",
      executed: [],
      unavailable: ["agent-execution"],
    };
  }

  if (includesAny(text, ["create a new business", "new business"])) {
    return {
      intent: "create-business",
      reply: `${sir}, I opened the Empire creation form. A business is recorded only after you submit it. I have not created one yet.`,
      navigate: "/empire?create=1",
      executed: [],
      unavailable: [],
    };
  }

  if (includesAny(text, ["create a new ai employee", "new ai employee", "create an employee"])) {
    return {
      intent: "create-personnel",
      reply: `${sir}, I opened Personnel so you can create a profile. A new profile is not an operational agent, and no paid model will be activated.`,
      navigate: "/personnel?create=1",
      executed: [],
      unavailable: ["ai-agents"],
    };
  }

  if (includesAny(text, ["development team", "new application", "build a", "software"])) {
    return {
      intent: "development",
      reply: `${sir}, the Software Development Center can record an application idea locally. Development agents, repositories, testing, and deployment are not connected. I have not generated code or deployed anything.`,
      navigate: "/development",
      executed: [],
      unavailable: ["github", "development-agents", "deployment"],
    };
  }

  if (includesAny(text, ["marketing", "campaign"])) {
    return {
      intent: "marketing",
      reply: `${sir}, a campaign cannot be published from this headquarters. External communication requires your authorization, and no marketing channel is connected. I opened Communications. Nothing was sent.`,
      navigate: "/communications",
      executed: [],
      unavailable: ["email", "social"],
    };
  }

  if (includesAny(text, ["opportunit", "market research", "competitor"])) {
    return {
      intent: "research",
      reply: `${sir}, external research services are not connected. Intelligence can show local demonstration analysis only. I will not present assumptions as verified findings.`,
      navigate: "/intelligence",
      executed: [],
      unavailable: ["research-apis"],
    };
  }

  if (includesAny(text, ["schedule a meeting", "calendar"])) {
    return {
      intent: "calendar",
      reply: `${sir}, calendar services are not connected. I cannot schedule a meeting, and I have not created one.`,
      executed: [],
      unavailable: ["calendar"],
    };
  }

  const moduleMatch = Object.keys(MODULE_PATHS).find((key) => text === key || text === `open ${key}` || text === `show ${key}` || text.includes(`open ${key}`));
  if (moduleMatch) {
    const path = MODULE_PATHS[moduleMatch];
    return {
      intent: "navigate",
      reply: `${sir}, opening ${moduleMatch}.`,
      navigate: path,
      executed: ["navigation"],
      unavailable: [],
    };
  }

  if (includesAny(text, ["help", "what can you do", "commands"])) {
    return {
      intent: "help",
      reply: `${sir}, in demonstration mode I can brief you from local records, open modules, and prepare forms. I cannot send messages, spend money, deploy applications, or command operational agents. Ask for a briefing, empire status, authorizations, treasury, personnel, or say open followed by a module name.`,
      executed: [],
      unavailable: [],
    };
  }

  return {
    intent: "unrecognized",
    reply: `${sir}, I understood the words, but I do not have a connected capability for that order. I have not performed an action. Ask for a briefing, or say help for the commands available in demonstration mode.`,
    executed: [],
    unavailable: ["natural-language-model"],
  };
}

export function moduleFromPath(pathname: string): ModuleId {
  if (pathname.startsWith("/empire")) return "empire";
  if (pathname.startsWith("/personnel")) return "personnel";
  if (pathname.startsWith("/missions")) return "missions";
  if (pathname.startsWith("/systems")) return "systems";
  if (pathname.startsWith("/intelligence")) return "intelligence";
  if (pathname.startsWith("/communications")) return "communications";
  if (pathname.startsWith("/authorization")) return "authorization";
  if (pathname.startsWith("/automation")) return "automation";
  if (pathname.startsWith("/development")) return "development";
  if (pathname.startsWith("/treasury")) return "treasury";
  if (pathname.startsWith("/vault")) return "vault";
  return "core";
}

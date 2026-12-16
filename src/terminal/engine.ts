import type { Locale } from "../data/portfolioData";

export type ActiveView =
  | "projects"
  | "experience"
  | "articles"
  | "personal"
  | "skills"
  | "network"
  | "resume"
  | "github"
  | "linkedin"
  | "help";

export type TerminalResult =
  | { kind: "noop" }
  | { kind: "clear" }
  | { kind: "view"; commandEcho: string; view: ActiveView }
  | { kind: "lang"; commandEcho: string; locale: Locale }
  | { kind: "error"; commandEcho: string; unknown: string };

export const MAX_INPUT_LENGTH = 160;

export const AUTOCOMPLETE_COMMANDS = [
  "ls -la",
  "ls projects/",
  "ls articles/",
  "cat personal.txt",
  "cat experience/",
  "cat skills.txt",
  "cat contact.txt",
  "cat network",
  "open resume.pdf",
  "help",
  "clear",
  "lang tr",
  "lang en",
  "github",
  "linkedin",
  "whoami",
] as const;

/** Normalize raw terminal input: collapse whitespace, trim, cap length. */
export function normalizeCommand(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_INPUT_LENGTH);
}

/**
 * Pure command parser: maps shell-style and shorthand commands to structured views.
 * Never executes arbitrary strings; input is only matched against known commands.
 */
export function resolveCommand(
  raw: string,
  currentLocale: Locale,
): TerminalResult {
  const normalized = normalizeCommand(raw);
  if (!normalized) return { kind: "noop" };

  const lower = normalized.toLowerCase();
  const [head, ...rest] = lower.split(" ");
  const arg = rest.join(" ").replace(/\/+$/, "");

  if (head === "clear" || head === "cls") {
    return { kind: "clear" };
  }

  if (head === "help" || head === "?") {
    return { kind: "view", commandEcho: normalized, view: "help" };
  }

  if (head === "whoami" || head === "personal" || head === "about") {
    return { kind: "view", commandEcho: normalized, view: "personal" };
  }

  if (head === "projects") {
    return { kind: "view", commandEcho: normalized, view: "projects" };
  }

  if (head === "experience" || head === "exp") {
    return { kind: "view", commandEcho: normalized, view: "experience" };
  }

  if (head === "articles" || head === "blog") {
    return { kind: "view", commandEcho: normalized, view: "articles" };
  }

  if (head === "skills" || head === "stack") {
    return { kind: "view", commandEcho: normalized, view: "skills" };
  }

  if (head === "network" || head === "contact") {
    return { kind: "view", commandEcho: normalized, view: "network" };
  }

  if (head === "resume" || head === "cv") {
    return { kind: "view", commandEcho: normalized, view: "resume" };
  }

  if (head === "github" || head === "github_profile") {
    return { kind: "view", commandEcho: normalized, view: "github" };
  }

  if (head === "linkedin") {
    return { kind: "view", commandEcho: normalized, view: "linkedin" };
  }

  if (head === "lang" || head === "language") {
    if (arg === "tr" || arg === "turkish" || arg === "türkçe") {
      return { kind: "lang", commandEcho: normalized, locale: "tr" };
    }
    if (arg === "en" || arg === "english" || arg === "ingilizce") {
      return { kind: "lang", commandEcho: normalized, locale: "en" };
    }
    const toggled: Locale = currentLocale === "tr" ? "en" : "tr";
    return { kind: "lang", commandEcho: normalized, locale: toggled };
  }

  if (head === "ls" || head === "ll") {
    if (!arg || arg === "-la" || arg === "-l" || arg === "-a" || arg === ".") {
      return { kind: "clear" };
    }
    if (arg === "projects" || arg === "-la projects") {
      return { kind: "view", commandEcho: normalized, view: "projects" };
    }
    if (arg === "experience" || arg === "-la experience") {
      return { kind: "view", commandEcho: normalized, view: "experience" };
    }
    if (arg === "articles" || arg === "-la articles") {
      return { kind: "view", commandEcho: normalized, view: "articles" };
    }
    return {
      kind: "error",
      commandEcho: normalized,
      unknown: normalized.slice(0, 60),
    };
  }

  if (head === "cat" || head === "open") {
    if (arg === "personal.txt" || arg === "personal") {
      return { kind: "view", commandEcho: normalized, view: "personal" };
    }
    if (arg === "skills.txt" || arg === "skills") {
      return { kind: "view", commandEcho: normalized, view: "skills" };
    }
    if (arg === "network" || arg === "contact" || arg === "contact.txt") {
      return { kind: "view", commandEcho: normalized, view: "network" };
    }
    if (
      arg === "experience/recent" ||
      arg === "experience" ||
      arg === "experience.txt"
    ) {
      return { kind: "view", commandEcho: normalized, view: "experience" };
    }
    if (arg === "resume.pdf" || arg === "my_cv.pdf" || arg === "cv") {
      return { kind: "view", commandEcho: normalized, view: "resume" };
    }
    if (arg === "github_profile") {
      return { kind: "view", commandEcho: normalized, view: "github" };
    }
    if (arg === "projects") {
      return { kind: "view", commandEcho: normalized, view: "projects" };
    }
    if (arg === "articles") {
      return { kind: "view", commandEcho: normalized, view: "articles" };
    }
    return {
      kind: "error",
      commandEcho: normalized,
      unknown: normalized.slice(0, 60),
    };
  }

  return {
    kind: "error",
    commandEcho: normalized,
    unknown: head.slice(0, 40),
  };
}

/** Tab completion: returns the first matching canonical command, or null. */
export function autocompleteCommand(raw: string): string | null {
  const trimmed = raw.trimStart().toLowerCase();
  if (!trimmed) return null;
  const match = AUTOCOMPLETE_COMMANDS.find((cmd) => cmd.startsWith(trimmed));
  return match ?? null;
}

/** Shell-like ↑ / ↓ command history with draft preservation. */
export class CommandHistory {
  private entries: string[] = [];
  private cursor = 0;
  private draft = "";

  constructor(private readonly limit = 50) {}

  push(entry: string): void {
    const clean = normalizeCommand(entry);
    if (clean && this.entries.at(-1) !== clean) {
      this.entries.push(clean);
      if (this.entries.length > this.limit) this.entries.shift();
    }
    this.cursor = this.entries.length;
    this.draft = "";
  }

  previous(current: string): string {
    if (this.cursor === this.entries.length) this.draft = current;
    if (this.cursor > 0) this.cursor--;
    return this.entries[this.cursor] ?? current;
  }

  next(): string {
    if (this.cursor < this.entries.length) this.cursor++;
    return this.cursor === this.entries.length
      ? this.draft
      : this.entries[this.cursor];
  }
}

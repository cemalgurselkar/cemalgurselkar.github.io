/**
 * Simulated terminal: command registry.
 *
 * Pure functions, no DOM. Input is only ever matched against this fixed list of command names;
 * nothing is evaluated or executed. Output is structured data (text + vetted links), which the
 * UI renders with textContent — never innerHTML.
 */

export interface TerminalProject {
  slug?: string;
  title: string;
  description: string;
  href: string;
  technologies?: string[];
  architecture?: string;
  benchmark?: string;
}

export interface TerminalSkillGroup {
  group: string;
  items: string[];
}

export interface TerminalData {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  interests: string[];
  focus: string[];
  skills?: TerminalSkillGroup[];
  githubUrl?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  email?: string;
  mediumProfileUrl?: string;
  projects: TerminalProject[];
  articles: { title: string; url: string; date: string }[];
}

export type Tone =
  "default" | "muted" | "accent" | "warm" | "success" | "error";

export interface LinkSegment {
  text: string;
  href: string;
  /** Opens in a new tab (external sites). */
  external?: boolean;
}

export type Segment = string | LinkSegment;

export interface Line {
  segments: Segment[];
  tone?: Tone;
}

export type Action = "clear" | "exit" | "universe";

export interface CommandResult {
  lines: Line[];
  action?: Action;
}

export interface CommandContext {
  data: TerminalData;
  now?: Date;
  locale?: string;
  timeZone?: string;
}

type CommandGroup = "engineering" | "profile" | "observatory";

interface CommandDef {
  name: string;
  summary: string;
  group: CommandGroup;
  run: (ctx: CommandContext, args: string[]) => CommandResult;
}

export const PROMPT = "visitor@observatory:~$";
export const MAX_INPUT = 200;

const line = (text: string, tone?: Tone): Line => ({ segments: [text], tone });
const blank: Line = { segments: [""] };
const notConfigured = (what: string): CommandResult => ({
  lines: [line(`${what} is not configured yet.`, "muted")],
});
const linkLine = (label: string, href: string, external = true): Line => ({
  segments: [
    `${label} `,
    { text: href.replace(/^mailto:/, ""), href, external },
  ],
});

const matchProjects = (
  projects: TerminalProject[],
  query?: string,
): TerminalProject[] => {
  if (!query) return projects;
  const q = query.toLowerCase();
  return projects.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      (p.slug?.toLowerCase().includes(q) ?? false),
  );
};

const DATE_STYLE: Intl.DateTimeFormatOptions = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZoneName: "short",
};

const HELP_GROUPS: { key: CommandGroup; heading: string }[] = [
  { key: "engineering", heading: "Engineering & systems:" },
  { key: "profile", heading: "Profile & writing:" },
  { key: "observatory", heading: "Observatory & shell:" },
];

const COMMANDS: CommandDef[] = [
  {
    name: "help",
    summary: "list available commands",
    group: "observatory",
    run: () => ({
      lines: [
        line("Available commands:", "accent"),
        ...HELP_GROUPS.flatMap(({ key, heading }) => [
          blank,
          line(heading, "warm"),
          ...COMMANDS.filter((c) => c.group === key).map((c) =>
            line(`  ${c.name.padEnd(14)} ${c.summary}`),
          ),
        ]),
        blank,
        line(
          "Tip: pass a project name to 'bench', 'architecture', or 'projects' (e.g. 'bench astrarag'). ↑ / ↓ for history.",
          "muted",
        ),
      ],
    }),
  },
  {
    name: "whoami",
    summary: "engineer profile and focus",
    group: "profile",
    run: ({ data }) => ({
      lines: [
        line(data.name, "accent"),
        line(data.role, "warm"),
        blank,
        line(data.tagline),
        line(data.bio, "muted"),
      ],
    }),
  },
  {
    name: "projects",
    summary: "list engineering projects [name]",
    group: "engineering",
    run: ({ data }, args) => {
      if (data.projects.length === 0) {
        return { lines: [line("No projects published yet.", "muted")] };
      }
      const query = args[0];
      const matches = matchProjects(data.projects, query);
      if (matches.length === 0) {
        return {
          lines: [
            line(`No project matching '${query.slice(0, 40)}'.`, "error"),
            line("Run 'projects' to list all projects.", "muted"),
          ],
        };
      }
      return {
        lines: [
          line(`${matches.length} project(s):`, "accent"),
          ...matches.flatMap((p) => [
            {
              segments: [
                "  → ",
                { text: p.title, href: p.href },
                ...(p.technologies?.length
                  ? [`  [${p.technologies.join(", ")}]`]
                  : []),
              ],
            },
            line(`    ${p.description}`, "muted"),
          ]),
        ],
      };
    },
  },
  {
    name: "bench",
    summary: "inspect project benchmarks and bounds [name]",
    group: "engineering",
    run: ({ data }, args) => {
      const withBench = data.projects.filter((p) => Boolean(p.benchmark));
      if (withBench.length === 0) {
        return { lines: [line("No benchmark data recorded yet.", "muted")] };
      }
      const query = args[0];
      const matches = matchProjects(withBench, query);
      if (matches.length === 0) {
        return {
          lines: [
            line(`No benchmark matching '${query.slice(0, 40)}'.`, "error"),
            line(
              `Available: ${withBench.map((p) => p.slug ?? p.title.toLowerCase()).join(", ")}`,
              "muted",
            ),
          ],
        };
      }
      return {
        lines: [
          line("Recorded benchmarks & bounds:", "accent"),
          ...matches.flatMap((p) => [
            { segments: ["  → ", { text: p.title, href: p.href }] },
            line(`    ${p.benchmark}`, "muted"),
          ]),
        ],
      };
    },
  },
  {
    name: "architecture",
    summary: "show system pipeline diagrams [name]",
    group: "engineering",
    run: ({ data }, args) => {
      const withArch = data.projects.filter((p) => Boolean(p.architecture));
      if (withArch.length === 0) {
        return {
          lines: [line("No architecture summaries recorded yet.", "muted")],
        };
      }
      const query = args[0];
      const matches = matchProjects(withArch, query);
      if (matches.length === 0) {
        return {
          lines: [
            line(`No architecture matching '${query.slice(0, 40)}'.`, "error"),
            line(
              `Available: ${withArch.map((p) => p.slug ?? p.title.toLowerCase()).join(", ")}`,
              "muted",
            ),
          ],
        };
      }
      return {
        lines: [
          line("System architecture summaries:", "accent"),
          ...matches.flatMap((p) => [
            { segments: ["  → ", { text: p.title, href: p.href }] },
            line(`    ${p.architecture}`, "muted"),
          ]),
        ],
      };
    },
  },
  {
    name: "stack",
    summary: "core technologies by layer",
    group: "engineering",
    run: ({ data }) => {
      if (data.skills && data.skills.length > 0) {
        return {
          lines: [
            line("Engineering stack:", "accent"),
            ...data.skills.map((s) =>
              line(`  ${s.group.padEnd(10)} ${s.items.join(" · ")}`),
            ),
          ],
        };
      }
      const fallback = [
        ...new Set(data.projects.flatMap((p) => p.technologies ?? [])),
      ];
      return fallback.length === 0
        ? { lines: [line("No stack configured yet.", "muted")] }
        : {
            lines: [
              line("Engineering stack:", "accent"),
              line(`  ${fallback.join(" · ")}`),
            ],
          };
    },
  },
  {
    name: "interests",
    summary: "technical research areas",
    group: "profile",
    run: ({ data }) => {
      const items = [...new Set([...data.focus, ...data.interests])];
      return items.length === 0
        ? { lines: [line("No interests configured yet.", "muted")] }
        : {
            lines: [
              ...(data.focus[0]
                ? [line(`Currently exploring: ${data.focus[0]}`, "success")]
                : []),
              ...data.interests.map((i) => line(`  * ${i}`)),
            ],
          };
    },
  },
  {
    name: "articles",
    summary: "technical writing on Medium",
    group: "profile",
    run: ({ data }) => {
      if (data.articles.length === 0) {
        return {
          lines: [
            line("No articles published yet.", "muted"),
            ...(data.mediumProfileUrl
              ? [linkLine("Medium:", data.mediumProfileUrl)]
              : []),
          ],
        };
      }
      return {
        lines: [
          line(`${data.articles.length} article(s) on Medium:`, "accent"),
          ...data.articles.map((a) => ({
            segments: [
              `  ${a.date}  `,
              { text: a.title, href: a.url, external: true },
            ],
          })),
        ],
      };
    },
  },
  {
    name: "github",
    summary: "GitHub profile",
    group: "profile",
    run: ({ data }) =>
      data.githubUrl
        ? { lines: [linkLine("GitHub:", data.githubUrl)] }
        : notConfigured("GitHub"),
  },
  {
    name: "linkedin",
    summary: "LinkedIn profile",
    group: "profile",
    run: ({ data }) =>
      data.linkedinUrl
        ? { lines: [linkLine("LinkedIn:", data.linkedinUrl)] }
        : notConfigured("LinkedIn"),
  },
  {
    name: "resume",
    summary: "download CV (PDF)",
    group: "profile",
    run: ({ data }) =>
      data.resumeUrl
        ? { lines: [linkLine("CV:", data.resumeUrl)] }
        : notConfigured("A CV"),
  },
  {
    name: "date",
    summary: "local date and time",
    group: "observatory",
    run: ({ now = new Date(), locale, timeZone }) => ({
      lines: [
        line(
          new Intl.DateTimeFormat(locale, { ...DATE_STYLE, timeZone }).format(
            now,
          ),
        ),
      ],
    }),
  },
  {
    name: "universe",
    summary: "starfield simulation",
    group: "observatory",
    run: () => ({
      lines: [
        line("Booting a pocket universe… (runs for a few seconds)", "muted"),
      ],
      action: "universe",
    }),
  },
  {
    name: "clear",
    summary: "clear terminal output",
    group: "observatory",
    run: () => ({ lines: [], action: "clear" }),
  },
  {
    name: "exit",
    summary: "close the terminal",
    group: "observatory",
    run: () => ({
      lines: [line("Session closed.", "muted")],
      action: "exit",
    }),
  },
];

export const COMMAND_NAMES = COMMANDS.map((c) => c.name);

export const WELCOME: Line[] = [
  line("Welcome to my digital observatory.", "accent"),
  blank,
  line("System: Cemal Gürsel Portfolio v1.0"),
  { segments: ["Status: ", "Online"], tone: "success" },
  blank,
  line(
    "Type 'help' — inspect 'projects', 'bench', 'stack', or 'architecture'.",
    "muted",
  ),
];

/** Normalise raw input: trim, collapse spaces, cap length. */
export function normalizeInput(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_INPUT);
}

/** Run one line of input. First word selects the command; remaining tokens are passed as arguments. */
export function runCommand(raw: string, ctx: CommandContext): CommandResult {
  const input = normalizeInput(raw);
  if (!input) return { lines: [] };
  const [rawName, ...args] = input.split(" ");
  const name = rawName.toLowerCase();
  const command = COMMANDS.find((c) => c.name === name);
  if (!command) {
    return {
      lines: [
        line(`command not found: ${name.slice(0, 40)}`, "error"),
        line("Type 'help' to see what's available.", "muted"),
      ],
    };
  }
  return command.run(ctx, args);
}

/** Only these hrefs are ever rendered as links. */
export function isSafeHref(href: string): boolean {
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    const url = new URL(href);
    return (
      url.protocol === "https:" ||
      url.protocol === "http:" ||
      url.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

/** Command history with ↑/↓ navigation (like a shell). */
export class History {
  private entries: string[] = [];
  private cursor = 0;
  private draft = "";

  constructor(private readonly limit = 50) {}

  push(entry: string): void {
    const value = normalizeInput(entry);
    if (value && this.entries.at(-1) !== value) {
      this.entries.push(value);
      if (this.entries.length > this.limit) this.entries.shift();
    }
    this.cursor = this.entries.length;
    this.draft = "";
  }

  /** ↑ — older entry. `current` is what's in the input now (kept as a draft). */
  previous(current: string): string {
    if (this.cursor === this.entries.length) this.draft = current;
    if (this.cursor > 0) this.cursor--;
    return this.entries[this.cursor] ?? current;
  }

  /** ↓ — newer entry, ending at the saved draft. */
  next(): string {
    if (this.cursor < this.entries.length) this.cursor++;
    return this.cursor === this.entries.length
      ? this.draft
      : this.entries[this.cursor];
  }
}

import { portfolioData, PROMPT, type Locale } from "../data/portfolioData";
import type { ActiveView } from "../terminal/engine";

export type ActivePanelState =
  | { kind: "view"; commandEcho: string; view: ActiveView }
  | { kind: "lang"; commandEcho: string; locale: Locale }
  | { kind: "error"; commandEcho: string; unknown: string };

interface ActiveOutputProps {
  panel: ActivePanelState;
  locale: Locale;
  resumeUrl: string;
  onClear: () => void;
}

export function ActiveOutput({
  panel,
  locale,
  resumeUrl,
  onClear,
}: ActiveOutputProps) {
  const { personal, projects, experience, articles, skills, ui } =
    portfolioData;

  return (
    <section
      aria-label="Active command output"
      aria-live="polite"
      data-testid="active-output"
      className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3 text-[14.5px] leading-[1.6] sm:text-[15px]"
    >
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#212a36] pb-1.5">
        <div className="truncate">
          <span className="tone-green font-medium">{PROMPT}</span>{" "}
          <span className="text-[#e2e8f0]">{panel.commandEcho}</span>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 cursor-pointer rounded border border-[#2d3a4b] px-2 py-0.5 text-[12.5px] text-[#94a3b8] transition-colors hover:border-[#38bdf8] hover:text-[#38bdf8]"
          aria-label="Clear active output"
        >
          [clear]
        </button>
      </div>

      {panel.kind === "error" && (
        <div className="space-y-1">
          <p className="text-[#f87171]">
            bash: {panel.unknown}: {ui.labels.commandNotFound[locale]}
          </p>
          <p className="text-[#94a3b8]">{ui.labels.tryHelp[locale]}</p>
        </div>
      )}

      {panel.kind === "lang" && (
        <p className="tone-green">{ui.labels.langSwitch[panel.locale]}</p>
      )}

      {panel.kind === "view" && panel.view === "projects" && (
        <ul className="space-y-1.5">
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
            >
              <span className="tone-amber shrink-0 font-semibold">
                {project.index}
              </span>
              <span className="font-semibold text-[#e2e8f0]">
                {project.name}
              </span>
              <span className="text-[#64748b]">—</span>
              <span className="text-[#cbd5e1]">{project.summary[locale]}</span>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tone-cyan shrink-0 underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
              >
                {ui.labels.githubLink[locale]}
              </a>
            </li>
          ))}
        </ul>
      )}

      {panel.kind === "view" && panel.view === "experience" && (
        <div className="space-y-3">
          {experience.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="tone-amber font-semibold">
                  {item.role} @ {item.company}
                </span>
              </div>
              <p className="text-[#e2e8f0]">{item.summary[locale]}</p>
              <p className="text-[13.5px] text-[#38bdf8]">
                [{item.tags.join(" · ")}]
              </p>
            </div>
          ))}
        </div>
      )}

      {panel.kind === "view" && panel.view === "articles" && (
        <div className="space-y-2">
          <ul className="space-y-1.5">
            {articles.map((article) => (
              <li
                key={article.id}
                className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
              >
                <span className="tone-amber shrink-0 text-[14px]">
                  [{article.date}]
                </span>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
                >
                  {article.title}
                </a>
                <span className="text-[13.5px] text-[#94a3b8]">
                  {ui.labels.mediumLink[locale]}
                </span>
              </li>
            ))}
          </ul>
          <p className="pt-0.5 text-[14px] text-[#94a3b8]">
            {ui.labels.allMedium[locale]}:{" "}
            <a
              href={personal.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              {personal.mediumUrl}
            </a>
          </p>
        </div>
      )}

      {panel.kind === "view" && panel.view === "skills" && (
        <div className="space-y-2">
          {skills.map((group) => (
            <div
              key={group.label}
              className="flex flex-wrap items-baseline gap-x-2.5"
            >
              <span className="tone-amber min-w-[116px] shrink-0 font-semibold">
                {group.label}
              </span>
              <span className="text-[#e2e8f0]">{group.items.join(", ")}</span>
            </div>
          ))}
        </div>
      )}

      {panel.kind === "view" && panel.view === "personal" && (
        <div className="space-y-1 text-[#cbd5e1]">
          <p className="font-semibold text-[#e2e8f0]">{personal.headline}</p>
          <p>
            {ui.labels.email[locale]}:{" "}
            <a
              href={`mailto:${personal.email}`}
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              {personal.email}
            </a>{" "}
            | {ui.labels.location[locale]}: {personal.location[locale]}
          </p>
          <p>{personal.bio[locale]}</p>
          <div className="flex flex-wrap gap-x-4 pt-1.5 text-[14px]">
            <a
              href={personal.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              GitHub
            </a>
            <a
              href={personal.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              LinkedIn
            </a>
            <a
              href={personal.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              Medium
            </a>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-amber underline decoration-[#fbbf24]/40 underline-offset-4 hover:text-white"
            >
              resume.pdf {ui.labels.pdfLink[locale]}
            </a>
          </div>
        </div>
      )}

      {panel.kind === "view" && panel.view === "network" && (
        <div className="space-y-1 text-[#cbd5e1]">
          <p className="font-semibold text-[#e2e8f0]">
            {locale === "tr"
              ? "İletişim & Ağ Bağlantıları"
              : "Contact & Network Profiles"}
          </p>
          <p>
            {ui.labels.email[locale]}:{" "}
            <a
              href={`mailto:${personal.email}`}
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              {personal.email}
            </a>{" "}
            | {ui.labels.location[locale]}: {personal.location[locale]}
          </p>
          <div className="flex flex-wrap gap-x-4 pt-1 text-[14px]">
            <a
              href={personal.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              GitHub {ui.labels.githubLink[locale]}
            </a>
            <a
              href={personal.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              LinkedIn
            </a>
            <a
              href={personal.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
            >
              Medium {ui.labels.mediumLink[locale]}
            </a>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tone-amber underline decoration-[#fbbf24]/40 underline-offset-4 hover:text-white"
            >
              resume.pdf {ui.labels.pdfLink[locale]}
            </a>
          </div>
        </div>
      )}

      {panel.kind === "view" && panel.view === "resume" && (
        <p className="text-[#cbd5e1]">
          resume.pdf{" "}
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
          >
            {resumeUrl} {ui.labels.pdfLink[locale]}
          </a>
        </p>
      )}

      {panel.kind === "view" && panel.view === "github" && (
        <p className="text-[#cbd5e1]">
          GitHub:{" "}
          <a
            href={personal.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
          >
            {personal.githubUrl} {ui.labels.githubLink[locale]}
          </a>
        </p>
      )}

      {panel.kind === "view" && panel.view === "linkedin" && (
        <p className="text-[#cbd5e1]">
          LinkedIn:{" "}
          <a
            href={personal.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
          >
            {personal.linkedinUrl}
          </a>
        </p>
      )}

      {panel.kind === "view" && panel.view === "help" && (
        <ul className="space-y-1">
          {ui.helpRows.map((row) => (
            <li
              key={row.cmd}
              className="flex flex-wrap items-baseline gap-x-3 sm:flex-nowrap"
            >
              <span className="tone-green min-w-[205px] shrink-0 font-medium">
                {row.cmd}
              </span>
              <span className="text-[#cbd5e1]">{row.desc[locale]}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

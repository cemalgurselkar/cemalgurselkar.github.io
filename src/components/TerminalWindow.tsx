import { type FormEvent, type KeyboardEvent, type RefObject } from "react";
import {
  portfolioData,
  PROMPT,
  WINDOW_TITLE,
  type DirectoryEntry,
  type Locale,
} from "../data/portfolioData";
import {
  autocompleteCommand,
  MAX_INPUT_LENGTH,
  resolveCommand,
} from "../terminal/engine";
import { ActiveOutput, type ActivePanelState } from "./ActiveOutput";

interface TerminalWindowProps {
  locale: Locale;
  resumeUrl: string;
  input: string;
  onInputChange: (value: string) => void;
  activePanel: ActivePanelState | null;
  onExecute: (raw: string) => void;
  onClear: () => void;
  onHistoryPrev: () => void;
  onHistoryNext: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function TerminalWindow({
  locale,
  resumeUrl,
  input,
  onInputChange,
  activePanel,
  onExecute,
  onClear,
  onHistoryPrev,
  onHistoryNext,
  inputRef,
}: TerminalWindowProps) {
  const { personal, directory, ui } = portfolioData;

  const suggestion = autocompleteCommand(input);
  const ghostSuffix =
    suggestion &&
    input.trim().length > 0 &&
    suggestion.startsWith(input.trim().toLowerCase())
      ? suggestion.slice(input.trim().length)
      : "";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = input;
    onInputChange("");
    onExecute(value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Tab") {
      const completed = autocompleteCommand(input);
      if (completed) {
        event.preventDefault();
        onInputChange(completed);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      onHistoryPrev();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      onHistoryNext();
      return;
    }
    if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      onClear();
    }
  };

  const isEntryActive = (entry: DirectoryEntry): boolean => {
    if (entry.action.type !== "command" || activePanel?.kind !== "view") {
      return false;
    }
    const target = resolveCommand(entry.action.command, locale);
    return target.kind === "view" && target.view === activePanel.view;
  };

  const status = ui.statusBar[locale];

  return (
    <div
      data-testid="terminal-window"
      className="terminal-window flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950/85 shadow-2xl backdrop-blur-md"
    >
      {/* Window Title Bar */}
      <div
        data-testid="terminal-titlebar"
        className="flex h-9 shrink-0 items-center justify-between border-b border-slate-800/90 bg-slate-900/75 px-3.5 select-none"
      >
        <div
          className="flex w-14 items-center gap-2"
          aria-hidden="true"
          data-testid="window-dots"
        >
          <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
        </div>
        <span className="truncate text-[12.5px] font-medium text-[#cbd5e1]">
          {WINDOW_TITLE}
        </span>
        <div className="w-14" aria-hidden="true" />
      </div>

      {/* Main Scrollable Terminal Body */}
      <main
        id="main"
        className="term-scroll flex flex-1 flex-col justify-between overflow-y-auto bg-transparent px-4 py-4 text-[14.5px] leading-[1.6] sm:px-6 sm:text-[15px]"
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (
            target.closest("a, button, input") ||
            window.getSelection()?.toString()
          ) {
            return;
          }
          inputRef.current?.focus({ preventScroll: true });
        }}
      >
        <div className="space-y-3.5">
          {/* 1. Clean Info Box */}
          <section
            aria-label="Profile header"
            data-testid="info-box"
            className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2.5"
          >
            <h1 className="m-0 text-[15px] font-bold tracking-tight text-[#e2e8f0] sm:text-[15.5px]">
              {personal.headline}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#8b949e] sm:text-[14px]">
              {personal.location[locale]} •{" "}
              <a
                href={`mailto:${personal.email}`}
                className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
              >
                {personal.email}
              </a>{" "}
              •{" "}
              <a
                href={personal.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tone-cyan underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
              >
                github.com/cemalgurselkar
              </a>
            </p>
          </section>

          {/* 2. Auto-run: cat personal.txt */}
          <section aria-label="Personal summary" data-testid="startup-personal">
            <div>
              <span className="tone-green font-medium">{PROMPT}</span>{" "}
              <span className="text-[#e2e8f0]">cat personal.txt</span>
            </div>
            <p className="mt-1 text-[#cbd5e1]">{personal.bio[locale]}</p>
            <p className="mt-0.5 text-[13.5px] text-[#8b949e]">
              {personal.hint[locale]}
            </p>
          </section>

          {/* 3. Auto-run: ls -la */}
          <nav
            aria-label="Terminal directory navigation"
            data-testid="startup-ls"
          >
            <div>
              <span className="tone-green font-medium">{PROMPT}</span>{" "}
              <span className="text-[#e2e8f0]">ls -la</span>
            </div>
            <p className="mt-0.5 text-[13.5px] text-[#8b949e]">total 32</p>
            <ul className="mt-1 grid gap-0.5">
              {directory.map((entry) => {
                const active = isEntryActive(entry);
                const rowClass = `group flex min-h-[38px] sm:min-h-[32px] w-full items-center gap-x-3 rounded px-2 py-0.5 text-left transition-colors ${
                  active
                    ? "bg-[#38bdf8]/12 ring-1 ring-[#38bdf8]/40"
                    : "hover:bg-[#161b22]"
                }`;

                const rowContent = (
                  <>
                    <span className="hidden w-[96px] shrink-0 text-[13.5px] text-[#6e7681] md:inline">
                      {entry.permissions}
                    </span>
                    <span className="tone-cyan min-w-[140px] shrink-0 font-semibold group-hover:underline">
                      {entry.name}
                    </span>
                    <span className="tone-amber shrink-0 text-[13px]">
                      {entry.badge[locale]}
                    </span>
                  </>
                );

                const commandToRun = entry.action.command;
                return (
                  <li key={entry.name}>
                    <button
                      type="button"
                      onClick={() => onExecute(commandToRun)}
                      className={`${rowClass} cursor-pointer`}
                    >
                      {rowContent}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* 4. Option A: Replaceable Active Output Panel */}
          {activePanel && (
            <ActiveOutput
              panel={activePanel}
              locale={locale}
              resumeUrl={resumeUrl}
              onClear={onClear}
            />
          )}
        </div>

        {/* Interactive Bash Prompt */}
        <form
          onSubmit={handleSubmit}
          className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#21262d] pt-3"
          autoComplete="off"
        >
          <label
            htmlFor="terminal-command-input"
            className="tone-green shrink-0 font-medium"
          >
            {PROMPT}
          </label>

          <div className="relative flex min-w-[180px] flex-1 items-center">
            <input
              ref={inputRef}
              id="terminal-command-input"
              type="text"
              value={input}
              onChange={(event) => onInputChange(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_INPUT_LENGTH}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder={ui.labels.inputPlaceholder[locale]}
              aria-label="Terminal command input"
              className="w-full bg-transparent text-[16px] leading-[1.6] text-[#e2e8f0] caret-[#4ade80] outline-none placeholder:text-[#6e7681] sm:text-[15px]"
            />
            {ghostSuffix && (
              <span
                className="pointer-events-none hidden shrink-0 pl-2 text-[12.5px] text-[#6e7681] sm:inline"
                aria-hidden="true"
              >
                [Tab: {suggestion}]
              </span>
            )}
            <span className="term-cursor ml-1 shrink-0" aria-hidden="true" />
          </div>
        </form>
      </main>

      {/* 5. Terminal Bottom Status Bar */}
      <footer
        data-testid="terminal-statusbar"
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-800/90 bg-slate-900/75 px-4 py-1.5 text-[12px] text-slate-400"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="tone-green font-medium">{status.mode}</span>
          <span className="text-[#30363d]" aria-hidden="true">
            |
          </span>
          <span className="text-[#cbd5e1]">{status.shell}</span>
          <span className="hidden text-[#30363d] sm:inline" aria-hidden="true">
            |
          </span>
          <span className="tone-cyan hidden sm:inline">{status.clickable}</span>
        </div>
        <span className="text-[#8b949e]">{status.promptHint}</span>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { portfolioData, type Locale } from "./data/portfolioData";
import { CommandHistory, resolveCommand } from "./terminal/engine";
import { TopPanel } from "./components/TopPanel";
import { DesktopIcons } from "./components/DesktopIcons";
import { TerminalWindow } from "./components/TerminalWindow";
import { NetworkBackground } from "./components/NetworkBackground";
import type { ActivePanelState } from "./components/ActiveOutput";

const STORAGE_KEY = "portfolio-locale";

function getInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "tr" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return "tr";
}

export function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [input, setInput] = useState("");
  const [activePanel, setActivePanel] = useState<ActivePanelState | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyRef = useRef(new CommandHistory());

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage access errors
    }
  }, [locale]);

  const baseUrl = import.meta.env.BASE_URL.endsWith("/")
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const resumeUrl = `${baseUrl}${portfolioData.personal.resumeFile}`;

  const focusTerminal = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  const execute = (raw: string) => {
    historyRef.current.push(raw);
    const result = resolveCommand(raw, locale);

    if (result.kind === "noop") return;
    if (result.kind === "clear") {
      setActivePanel(null);
      return;
    }
    if (result.kind === "lang") {
      setLocale(result.locale);
      setActivePanel(result);
      return;
    }
    setActivePanel(result);
  };

  const resetHome = () => {
    setActivePanel(null);
    setInput("");
    focusTerminal();
  };

  return (
    <div className="linux-desktop">
      <NetworkBackground />

      <TopPanel
        locale={locale}
        onLocaleChange={setLocale}
        onFocusTerminal={focusTerminal}
      />

      <div className="desktop-workspace">
        <DesktopIcons
          resumeUrl={resumeUrl}
          githubUrl={portfolioData.personal.githubUrl}
          onResetHome={resetHome}
          onRunCommand={execute}
        />

        <TerminalWindow
          locale={locale}
          resumeUrl={resumeUrl}
          input={input}
          onInputChange={setInput}
          activePanel={activePanel}
          onExecute={execute}
          onClear={() => setActivePanel(null)}
          onHistoryPrev={() => setInput(historyRef.current.previous(input))}
          onHistoryNext={() => setInput(historyRef.current.next())}
          inputRef={inputRef}
        />
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Cpu, MemoryStick, Terminal, Volume2, Wifi } from "lucide-react";
import type { Locale } from "../data/portfolioData";

interface TopPanelProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  onFocusTerminal: () => void;
}

function formatClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

const CPU_BARS = [38, 52, 44, 65, 48, 36] as const;
const RAM_BARS = [56, 58, 60, 57, 62, 59] as const;

export function TopPanel({
  locale,
  onLocaleChange,
  onFocusTerminal,
}: TopPanelProps) {
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header
      aria-label="Linux desktop top panel"
      data-testid="top-panel"
      className="z-30 flex h-8 w-full shrink-0 items-center justify-between border-b border-slate-800/80 bg-[#090d16]/85 px-3 text-[12px] text-slate-300 backdrop-blur-md select-none"
    >
      {/* Left: Terminal indicator */}
      <nav aria-label="System menu" className="flex items-center">
        <button
          type="button"
          onClick={onFocusTerminal}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-slate-800/80 px-2 py-0.5 font-medium text-[#4ade80] transition-colors hover:bg-slate-800"
        >
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Terminal</span>
        </button>
      </nav>

      {/* Right: Language toggle, CPU/RAM mini graphs, Wi-Fi, Volume, Clock */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Compact TR | EN switcher */}
        <div
          className="inline-flex items-center rounded border border-slate-800 bg-slate-900/90 p-0.5 text-[10.5px]"
          role="group"
          aria-label="Language switcher"
        >
          {(["tr", "en"] as const).map((code) => {
            const active = locale === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onLocaleChange(code)}
                aria-pressed={active}
                className={`cursor-pointer rounded-[2px] px-1.5 py-0 font-semibold uppercase transition-colors ${
                  active
                    ? "bg-[#4ade80]/20 text-[#4ade80]"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>

        {/* CPU / RAM mini sparkline graphs */}
        <div
          className="hidden items-center gap-2.5 text-[10.5px] text-slate-400 lg:flex"
          aria-label="System resource indicators"
        >
          <span className="inline-flex items-center gap-1">
            <Cpu className="h-3 w-3 text-[#4ade80]" aria-hidden="true" />
            <span>CPU</span>
            <span
              className="inline-flex h-3.5 items-end gap-[2px] rounded-sm bg-slate-900/90 px-1 py-0.5"
              aria-hidden="true"
            >
              {CPU_BARS.map((pct, i) => (
                <span
                  key={i}
                  style={{ height: `${pct}%` }}
                  className="w-[2px] rounded-[1px] bg-[#4ade80]"
                />
              ))}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MemoryStick
              className="h-3 w-3 text-[#38bdf8]"
              aria-hidden="true"
            />
            <span>RAM</span>
            <span
              className="inline-flex h-3.5 items-end gap-[2px] rounded-sm bg-slate-900/90 px-1 py-0.5"
              aria-hidden="true"
            >
              {RAM_BARS.map((pct, i) => (
                <span
                  key={i}
                  style={{ height: `${pct}%` }}
                  className="w-[2px] rounded-[1px] bg-[#38bdf8]"
                />
              ))}
            </span>
          </span>
        </div>

        <Wifi
          className="hidden h-3.5 w-3.5 text-slate-400 sm:block"
          aria-hidden="true"
        />
        <Volume2
          className="hidden h-3.5 w-3.5 text-slate-400 sm:block"
          aria-hidden="true"
        />

        <time
          data-testid="panel-clock"
          className="font-medium text-slate-200 tabular-nums"
        >
          {clock}
        </time>
      </div>
    </header>
  );
}

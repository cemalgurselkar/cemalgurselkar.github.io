import type { ReactNode } from "react";
import {
  FileText,
  FolderCode,
  FolderGit2,
  Home,
  Network,
  Trash2,
} from "lucide-react";

interface DesktopIconsProps {
  resumeUrl: string;
  githubUrl: string;
  onResetHome: () => void;
  onRunCommand: (command: string) => void;
}

interface ShortcutTileProps {
  label: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
}

function ShortcutTile({ label, icon, href, onClick }: ShortcutTileProps) {
  const tileClass =
    "group flex w-28 flex-col items-center gap-1.5 rounded-lg px-2 py-1.5 text-center text-[12px] leading-tight text-slate-300 transition-colors hover:bg-slate-800/60 hover:text-white focus-visible:outline-2 focus-visible:outline-[#38bdf8]";

  const iconBox = (
    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800/90 bg-slate-950/70 backdrop-blur-sm transition-colors group-hover:border-[#38bdf8]/60">
      {icon}
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={tileClass}
      >
        {iconBox}
        <span className="whitespace-nowrap">{label}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${tileClass} cursor-pointer`}
    >
      {iconBox}
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

export function DesktopIcons({
  resumeUrl,
  githubUrl,
  onResetHome,
  onRunCommand,
}: DesktopIconsProps) {
  return (
    <aside
      aria-label="Desktop shortcuts"
      data-testid="desktop-icons"
      className="z-10 flex w-full max-w-[1050px] flex-wrap items-center justify-center gap-1.5 min-[960px]:absolute min-[960px]:top-3 min-[960px]:left-3 min-[960px]:w-auto min-[960px]:flex-col min-[960px]:items-start min-[960px]:gap-2"
    >
      <ShortcutTile
        label="Home"
        onClick={onResetHome}
        icon={<Home className="h-8 w-8 text-[#4ade80]" aria-hidden="true" />}
      />

      <ShortcutTile
        label="projects/"
        onClick={() => onRunCommand("ls projects/")}
        icon={
          <FolderCode className="h-8 w-8 text-[#38bdf8]" aria-hidden="true" />
        }
      />

      <ShortcutTile
        label="resume.pdf"
        href={resumeUrl}
        icon={
          <FileText className="h-8 w-8 text-[#fbbf24]" aria-hidden="true" />
        }
      />

      <ShortcutTile
        label="GitHub"
        href={githubUrl}
        icon={
          <FolderGit2 className="h-8 w-8 text-slate-200" aria-hidden="true" />
        }
      />

      <ShortcutTile
        label="Network"
        onClick={() => onRunCommand("cat contact.txt")}
        icon={<Network className="h-8 w-8 text-[#38bdf8]" aria-hidden="true" />}
      />

      <ShortcutTile
        label="Trash"
        onClick={() => onRunCommand("clear")}
        icon={<Trash2 className="h-8 w-8 text-slate-400" aria-hidden="true" />}
      />
    </aside>
  );
}
